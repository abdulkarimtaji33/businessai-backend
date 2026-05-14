import type { Response } from 'express';
import type { IdeaRepository } from '@/repositories/ideaRepository';
import type { MessageRepository } from '@/repositories/messageRepository';
import type { BusinessReport } from '@/types/idea';
import { getOpenAIClient } from '@/lib/openai/client';
import { sseWrite, sseDone } from '@/lib/sse';
import { buildChatPrompt } from '@/prompts/chat';
import { NotFoundError } from '@/errors';
import { config } from '@/config';
import logger from '@/lib/logger';

export class ChatService {
  constructor(
    private readonly ideaRepo: IdeaRepository,
    private readonly messageRepo: MessageRepository
  ) {}

  async chat(
    ideaId: string,
    userMessage: string,
    res: Response,
    signal: AbortSignal
  ): Promise<void> {
    // 1. Load idea + messages from DB
    const idea = await this.ideaRepo.findById(ideaId);
    if (!idea) throw new NotFoundError('Idea not found');

    let report: BusinessReport = {};
    try {
      report = JSON.parse(idea.report) as BusinessReport;
    } catch {
      // empty report is fine
    }

    const history = await this.messageRepo.listByIdea(ideaId);

    // 2. Save user message
    await this.messageRepo.create({
      ideaId,
      role: 'user',
      content: userMessage,
    });

    const { system, messages } = buildChatPrompt(idea, report, history, userMessage);
    const openai = getOpenAIClient();
    let fullResponse = '';
    let completionTokens = 0;

    try {
      const stream = await openai.chat.completions.create(
        {
          model: config.OPENAI_MODEL_MINI,
          messages: [
            { role: 'system', content: system },
            ...messages.map((m) => ({
              role: m.role as 'user' | 'assistant',
              content: m.content,
            })),
          ],
          stream: true,
          stream_options: { include_usage: true },
          temperature: 0.7,
          max_tokens: 1000,
        },
        { signal }
      );

      for await (const chunk of stream) {
        if (signal.aborted) break;
        const delta = chunk.choices[0]?.delta?.content ?? '';
        if (delta) {
          fullResponse += delta;
          if (!res.writableEnded) {
            sseWrite(res, 'chunk', { text: delta });
          }
        }
        if (chunk.usage) {
          completionTokens = chunk.usage.completion_tokens;
        }
      }

      // 6. Save assistant message
      await this.messageRepo.create({
        ideaId,
        role: 'assistant',
        content: fullResponse,
        tokens: completionTokens,
      });

      if (!res.writableEnded) {
        sseWrite(res, 'done', { messageId: null });
      }
    } catch (err) {
      logger.error({ err, ideaId }, 'Chat stream failed');
      if (!res.writableEnded) {
        sseWrite(res, 'error', {
          code: 'chat_failed',
          message: err instanceof Error ? err.message : 'Chat failed',
        });
      }
    } finally {
      if (!res.writableEnded) {
        sseDone(res);
      }
    }
  }
}
