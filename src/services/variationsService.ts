import type { Response } from 'express';
import type { IdeaRepository } from '@/repositories/ideaRepository';
import type { BusinessReport } from '@/types/idea';
import { getOpenAIClient } from '@/lib/openai/client';
import { withRetry } from '@/lib/openai/retry';
import { sseWrite, sseDone } from '@/lib/sse';
import { buildVariationsPrompt } from '@/prompts/variations';
import { generateToken } from '@/lib/crypto';
import { NotFoundError } from '@/errors';
import { config } from '@/config';
import logger from '@/lib/logger';

interface VariationItem {
  title: string;
  tagline: string;
  summary: string;
  differentiator: string;
}

export class VariationsService {
  constructor(private readonly ideaRepo: IdeaRepository) {}

  async createVariations(
    ideaId: string,
    sessionId: string | undefined,
    res: Response,
    signal: AbortSignal
  ): Promise<void> {
    const idea = await this.ideaRepo.findById(ideaId);
    if (!idea) throw new NotFoundError('Idea not found');

    let report: BusinessReport = {};
    try {
      report = JSON.parse(idea.report) as BusinessReport;
    } catch {
      // empty
    }

    const { system, user } = buildVariationsPrompt(idea, report);
    const openai = getOpenAIClient();

    try {
      sseWrite(res, 'start', { parentId: ideaId });

      const response = await withRetry(() =>
        openai.chat.completions.create(
          {
            model: config.OPENAI_MODEL,
            messages: [
              { role: 'system', content: system },
              { role: 'user', content: user },
            ],
            stream: false,
            temperature: 0.9,
            max_tokens: 3000,
            response_format: { type: 'json_object' },
          },
          { signal }
        )
      );

      if (signal.aborted) {
        sseWrite(res, 'error', { code: 'cancelled', message: 'Cancelled' });
        return;
      }

      const content = response.choices[0]?.message?.content ?? '[]';
      let variations: VariationItem[];
      try {
        const parsed = JSON.parse(content) as unknown;
        variations = Array.isArray(parsed)
          ? (parsed as VariationItem[])
          : ((parsed as Record<string, unknown>)['variations'] as VariationItem[]) ?? [];
      } catch {
        variations = [];
      }

      const variationIds: string[] = [];

      for (let i = 0; i < variations.length; i++) {
        const variation = variations[i];
        if (!variation) continue;

        const varId = generateToken(16);
        const filters = JSON.parse(idea.filters) as object;

        await this.ideaRepo.create({
          id: varId,
          ...(sessionId !== undefined ? { sessionId } : {}),
          title: variation.title ?? `Variation ${i + 1}`,
          filters: filters as Parameters<typeof this.ideaRepo.create>[0]['filters'],
          status: 'complete',
        });

        const varReport: BusinessReport = {
          executiveSummary: {
            title: variation.title ?? '',
            tagline: variation.tagline ?? '',
            uvp: variation.differentiator ?? '',
            keyHighlights: [],
            problemSolved: variation.summary ?? '',
          },
        };

        await this.ideaRepo.update(varId, {
          parent_id: ideaId,
          tagline: variation.tagline,
          report: JSON.stringify(varReport),
        });

        variationIds.push(varId);

        sseWrite(res, 'variation', {
          index: i,
          ideaId: varId,
          title: variation.title,
          tagline: variation.tagline,
          summary: variation.summary,
          differentiator: variation.differentiator,
        });
      }

      sseWrite(res, 'done', { parentId: ideaId, variationIds });
    } catch (err) {
      logger.error({ err, ideaId }, 'Variations generation failed');
      if (!res.writableEnded) {
        sseWrite(res, 'error', {
          code: 'variations_failed',
          message: err instanceof Error ? err.message : 'Failed to generate variations',
        });
      }
    } finally {
      if (!res.writableEnded) {
        sseDone(res);
      }
    }
  }
}
