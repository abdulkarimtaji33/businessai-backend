import type { Response } from 'express';
import type { IdeaRepository } from '@/repositories/ideaRepository';
import type { GenerationLogRepository } from '@/repositories/generationLogRepository';
import type { SectionHistoryRepository } from '@/repositories/sectionHistoryRepository';
import type { FilterInput } from '@/types/filters';
import type { BusinessReport } from '@/types/idea';
import { getOpenAIClient } from '@/lib/openai/client';
import { SectionStreamParser } from '@/lib/openai/stream';
import { withRetry } from '@/lib/openai/retry';
import { calculateCost } from '@/lib/openai/cost';
import { sseWrite, sseDone } from '@/lib/sse';
import { buildGenerateReportPrompt } from '@/prompts/generateReport';
import { generateToken } from '@/lib/crypto';
import { config } from '@/config';
import { SECTION_COUNT } from '@/constants/sections';
import logger from '@/lib/logger';

const GENERATION_TIMEOUT_MS = 90_000;

export class IdeaGenerationService {
  constructor(
    private readonly ideaRepo: IdeaRepository,
    private readonly logRepo: GenerationLogRepository,
    private readonly historyRepo: SectionHistoryRepository
  ) {}

  async generate(
    filters: FilterInput,
    sessionId: string | undefined,
    ipHash: string | undefined,
    res: Response,
    signal: AbortSignal
  ): Promise<void> {
    const ideaId = generateToken(16);
    let report: BusinessReport = {};
    let promptTokens = 0;
    let completionTokens = 0;
    let model = config.OPENAI_MODEL;

    // 1. Create idea row with status 'generating'
    await this.ideaRepo.create({
      id: ideaId,
      ...(sessionId !== undefined ? { sessionId } : {}),
      title: 'Generating…',
      filters,
      status: 'generating',
    });

    // 2. Emit SSE 'start' event with ideaId
    sseWrite(res, 'start', { ideaId });

    // Set up 90-second timeout
    const timeoutController = new AbortController();
    const timeoutId = setTimeout(() => timeoutController.abort(), GENERATION_TIMEOUT_MS);

    // Combine caller signal and timeout signal
    const combinedSignal = anySignal([signal, timeoutController.signal]);

    try {
      const { system, user } = buildGenerateReportPrompt(filters);
      const openai = getOpenAIClient();

      // 3. Stream from OpenAI
      const stream = await withRetry(() =>
        openai.chat.completions.create(
          {
            model,
            messages: [
              { role: 'system', content: system },
              { role: 'user', content: user },
            ],
            stream: true,
            stream_options: { include_usage: true },
            temperature: 0.8,
            max_tokens: 8000,
          },
          { signal: combinedSignal }
        )
      );

      const parser = new SectionStreamParser();
      let completedSections = 0;

      for await (const chunk of stream) {
        if (combinedSignal.aborted) break;

        const delta = chunk.choices[0]?.delta?.content ?? '';
        if (delta) {
          const completed = parser.feed(delta);
          for (const { key, rawJson } of completed) {
            let parsed: unknown;
            try {
              parsed = JSON.parse(rawJson) as unknown;
            } catch {
              try {
                // Attempt to fix truncated JSON by appending closing braces
                parsed = JSON.parse(rawJson + '}}') as unknown;
              } catch {
                parsed = { raw: rawJson };
              }
            }

            // Accumulate report
            (report as Record<string, unknown>)[key] = parsed;
            completedSections++;

            // Extract metadata from executiveSummary
            if (key === 'executiveSummary') {
              const summary = parsed as Record<string, unknown>;
              const title =
                (summary['title'] as string | undefined) ??
                (summary['businessName'] as string | undefined) ??
                (summary['ideaTitle'] as string | undefined);
              const tagline =
                (summary['tagline'] as string | undefined) ??
                (summary['slogan'] as string | undefined);
              await this.ideaRepo.update(ideaId, {
                ...(title ? { title } : {}),
                ...(tagline ? { tagline } : {}),
              });
            }

            if (key === 'feasibilityAssessment') {
              const feas = parsed as Record<string, unknown>;
              const score =
                (feas['overallScore'] as number | undefined) ??
                (feas['score'] as number | undefined) ??
                (feas['feasibilityScore'] as number | undefined);
              if (typeof score === 'number') {
                await this.ideaRepo.update(ideaId, { feasibility_score: score });
              }
            }

            if (key === 'businessOverview') {
              const biz = parsed as Record<string, unknown>;
              const industry = (biz['industry'] as string | undefined) ?? filters.industry;
              const businessType = (biz['businessType'] as string | undefined) ?? filters.businessType;
              const investmentLevel = (biz['investmentLevel'] as string | undefined) ?? filters.investmentLevel;
              await this.ideaRepo.update(ideaId, {
                ...(industry !== undefined ? { industry } : {}),
                ...(businessType !== undefined ? { business_type: businessType } : {}),
                ...(investmentLevel !== undefined ? { investment_level: investmentLevel } : {}),
              });
            }

            // 6. Update report in DB incrementally
            await this.ideaRepo.update(ideaId, { report: JSON.stringify(report) });

            // Emit section event
            if (!res.writableEnded) {
              sseWrite(res, 'section', { key, payload: parsed });
              sseWrite(res, 'progress', {
                completed: completedSections,
                total: SECTION_COUNT,
              });
            }
          }
        }

        // Capture usage from final chunk
        if (chunk.usage) {
          promptTokens = chunk.usage.prompt_tokens;
          completionTokens = chunk.usage.completion_tokens;
          model = chunk.model ?? model;
        }
      }

      // Flush remaining parser buffer
      const remaining = parser.flush();
      for (const { key, rawJson } of remaining) {
        let parsed: unknown;
        try {
          parsed = JSON.parse(rawJson) as unknown;
        } catch {
          parsed = { raw: rawJson };
        }
        (report as Record<string, unknown>)[key] = parsed;
        completedSections++;
        await this.ideaRepo.update(ideaId, { report: JSON.stringify(report) });
        if (!res.writableEnded) {
        sseWrite(res, 'section', { key, payload: parsed });
      }
    }

      if (combinedSignal.aborted) {
        await this.ideaRepo.update(ideaId, {
          status: 'error',
          error_message: 'Generation timed out or was cancelled',
        });
        if (!res.writableEnded) {
          sseWrite(res, 'error', { code: 'cancelled', message: 'Cancelled' });
        }
        return;
      }

      const cost = calculateCost(model, promptTokens, completionTokens);

      // 8. Update status to 'complete'
      await this.ideaRepo.update(ideaId, {
        status: 'complete',
        model_used: model,
        prompt_tokens: promptTokens,
        completion_tokens: completionTokens,
        cost_usd: cost,
      });

      // 10. Log generation
      await this.logRepo.create({
        ...(sessionId !== undefined ? { sessionId } : {}),
        ...(ipHash !== undefined ? { ipHash } : {}),
        ideaId,
        costUsd: cost,
      });

      if (!res.writableEnded) {
        sseWrite(res, 'done', { ideaId, cost });
      }
    } catch (err) {
      logger.error({ err, ideaId }, 'Idea generation failed');
      await this.ideaRepo.update(ideaId, {
        status: 'error',
        error_message: err instanceof Error ? err.message : 'Unknown error',
      });
      if (!res.writableEnded) {
        sseWrite(res, 'error', {
          code: 'generation_failed',
          message: err instanceof Error ? err.message : 'Generation failed',
        });
      }
    } finally {
      clearTimeout(timeoutId);
      if (!res.writableEnded) {
        sseDone(res);
      }
    }
  }
}

/** Resolves as aborted when any of the provided signals aborts. */
function anySignal(signals: AbortSignal[]): AbortSignal {
  const controller = new AbortController();
  for (const signal of signals) {
    if (signal.aborted) {
      controller.abort();
      break;
    }
    signal.addEventListener('abort', () => controller.abort(), { once: true });
  }
  return controller.signal;
}
