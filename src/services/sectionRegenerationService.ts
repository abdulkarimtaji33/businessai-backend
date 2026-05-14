import type { Response } from 'express';
import type { IdeaRepository } from '@/repositories/ideaRepository';
import type { SectionHistoryRepository } from '@/repositories/sectionHistoryRepository';
import type { SectionKey, BusinessReport } from '@/types/idea';
import { getOpenAIClient } from '@/lib/openai/client';
import { SectionStreamParser } from '@/lib/openai/stream';
import { withRetry } from '@/lib/openai/retry';
import { sseWrite, sseDone } from '@/lib/sse';
import { buildRegenerateSectionPrompt } from '@/prompts/regenerateSection';
import { NotFoundError } from '@/errors';
import { config } from '@/config';
import logger from '@/lib/logger';

export class SectionRegenerationService {
  constructor(
    private readonly ideaRepo: IdeaRepository,
    private readonly historyRepo: SectionHistoryRepository
  ) {}

  async regenerate(
    ideaId: string,
    sectionKey: SectionKey,
    reason: string | undefined,
    res: Response,
    signal: AbortSignal
  ): Promise<void> {
    // 1. Load idea + current report
    const idea = await this.ideaRepo.findById(ideaId);
    if (!idea) throw new NotFoundError('Idea not found');

    let report: BusinessReport = {};
    try {
      report = JSON.parse(idea.report) as BusinessReport;
    } catch {
      // empty report
    }

    const previousValue = (report as Record<string, unknown>)[sectionKey];

    const { system, user } = buildRegenerateSectionPrompt(sectionKey, report, reason);
    const openai = getOpenAIClient();
    let rawAccumulated = '';

    try {
      // 3. Stream from OpenAI
      const stream = await withRetry(() =>
        openai.chat.completions.create(
          {
            model: config.OPENAI_MODEL,
            messages: [
              { role: 'system', content: system },
              { role: 'user', content: user },
            ],
            stream: true,
            temperature: 0.8,
            max_tokens: 2000,
            response_format: { type: 'json_object' },
          },
          { signal }
        )
      );

      const parser = new SectionStreamParser();

      for await (const chunk of stream) {
        if (signal.aborted) break;
        const delta = chunk.choices[0]?.delta?.content ?? '';
        if (delta) {
          rawAccumulated += delta;
          if (!res.writableEnded) {
            sseWrite(res, 'chunk', { text: delta });
          }
          // Feed wrapped content to parser
          parser.feed(delta);
        }
      }

      if (signal.aborted) {
        if (!res.writableEnded) {
          sseWrite(res, 'error', { code: 'cancelled', message: 'Cancelled' });
        }
        return;
      }

      // 4. Parse new section value
      let newValue: unknown;
      try {
        newValue = JSON.parse(rawAccumulated) as unknown;
      } catch {
        // rawAccumulated is the section value itself (not wrapped)
        const flushed = parser.flush();
        if (flushed.length > 0) {
          try {
            newValue = JSON.parse(flushed[0]?.rawJson ?? '{}') as unknown;
          } catch {
            newValue = { raw: rawAccumulated };
          }
        } else {
          newValue = { raw: rawAccumulated };
        }
      }

      // 5. Save to section history
      await this.historyRepo.create({
        ideaId,
        sectionKey,
        previousValue,
        newValue,
        ...(reason !== undefined ? { reason } : {}),
      });

      // 6. Update idea report in DB
      (report as Record<string, unknown>)[sectionKey] = newValue;
      await this.ideaRepo.update(ideaId, { report: JSON.stringify(report) });

      if (!res.writableEnded) {
        sseWrite(res, 'section', { key: sectionKey, payload: newValue });
      }
    } catch (err) {
      logger.error({ err, ideaId, sectionKey }, 'Section regeneration failed');
      if (!res.writableEnded) {
        sseWrite(res, 'error', {
          code: 'regeneration_failed',
          message: err instanceof Error ? err.message : 'Regeneration failed',
        });
      }
    } finally {
      if (!res.writableEnded) {
        sseDone(res);
      }
    }
  }
}
