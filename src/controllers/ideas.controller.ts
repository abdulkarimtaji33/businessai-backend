import type { RequestHandler } from 'express';
import { pool as getPool } from '@/lib/db';
import { IdeaRepository } from '@/repositories/ideaRepository';
import { MessageRepository } from '@/repositories/messageRepository';
import { GenerationLogRepository } from '@/repositories/generationLogRepository';
import { SectionHistoryRepository } from '@/repositories/sectionHistoryRepository';
import { IdeaGenerationService } from '@/services/ideaGenerationService';
import { ChatService } from '@/services/chatService';
import { SectionRegenerationService } from '@/services/sectionRegenerationService';
import { VariationsService } from '@/services/variationsService';
import { LogoService } from '@/services/logoService';
import { ShareService } from '@/services/shareService';
import { ok, type PaginatedResult } from '@/types/api';
import { NotFoundError } from '@/errors';
import { sseStart } from '@/lib/sse';
import { hashIp } from '@/lib/crypto';
import type { FilterInput } from '@/types/filters';
import type { SectionKey, IdeaRow, TagRow } from '@/types/idea';

// ---------------------------------------------------------------------------
// Map database snake_case row → camelCase API response shape expected by the
// frontend's IdeaData type.
// ---------------------------------------------------------------------------
function mapIdea(row: IdeaRow, tags: TagRow[] = []): Record<string, unknown> {
  const toIso = (d: Date | string | null): string | null => {
    if (d === null) return null;
    if (d instanceof Date) return d.toISOString();
    return String(d);
  };

  let report: unknown = {};
  try { report = typeof row.report === 'string' ? JSON.parse(row.report) : row.report; } catch { /* */ }
  let filters: unknown = {};
  try { filters = typeof row.filters === 'string' ? JSON.parse(row.filters) : row.filters; } catch { /* */ }

  return {
    id: row.id,
    sessionId: row.session_id,
    parentId: row.parent_id,
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
    title: row.title,
    tagline: row.tagline,
    slug: row.slug,
    shareToken: row.share_token,
    isPublic: Boolean(row.is_public),
    industry: row.industry,
    businessType: row.business_type,
    investmentLevel: row.investment_level,
    feasibilityScore: row.feasibility_score,
    filters,
    report,
    logoUrl: row.logo_url,
    status: row.status,
    errorMessage: row.error_message,
    isSaved: Boolean(row.is_saved),
    savedAt: toIso(row.saved_at),
    userRating: row.user_rating,
    userNotes: row.user_notes,
    modelUsed: row.model_used,
    promptTokens: row.prompt_tokens,
    completionTokens: row.completion_tokens,
    costUsd: row.cost_usd,
    tags: tags.map((t) => ({ id: t.id, name: t.name, color: t.color })),
  };
}

const pool = getPool();
const ideaRepo = new IdeaRepository(pool);
const messageRepo = new MessageRepository(pool);
const logRepo = new GenerationLogRepository(pool);
const historyRepo = new SectionHistoryRepository(pool);

const generationService = new IdeaGenerationService(ideaRepo, logRepo, historyRepo);
const chatService = new ChatService(ideaRepo, messageRepo);
const regenerationService = new SectionRegenerationService(ideaRepo, historyRepo);
const variationsService = new VariationsService(ideaRepo);
const logoService = new LogoService(ideaRepo);
const shareService = new ShareService(ideaRepo);

// Re-export mapIdea for share controller
export { mapIdea };

// ---------------------------------------------------------------------------
// Suggest concept — generate a random business idea concept string via AI
// ---------------------------------------------------------------------------
export const suggestConcept: RequestHandler = async (_req, res, next) => {
  try {
    const { getOpenAIClient } = await import('@/lib/openai/client');
    const client = getOpenAIClient();
    const response = await client.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content:
            'You are a creative business strategist. Generate ONE concise, original business idea concept in 2–4 sentences. Be specific about the target market, problem solved, and unique angle. No bullet points, no headers — just a flowing paragraph.',
        },
        {
          role: 'user',
          content:
            'Surprise me with a creative and viable business idea concept I can build a full plan around.',
        },
      ],
      max_tokens: 200,
      temperature: 1.1,
    });
    const concept = response.choices[0]?.message?.content?.trim() ?? '';
    res.json(ok({ concept }));
  } catch (err) {
    next(err);
  }
};

export const listIdeas: RequestHandler = async (req, res, next) => {
  try {
    const q = req.query as {
      page?: string;
      pageSize?: string;
      search?: string;
      industry?: string;
      businessType?: string;
      investmentLevel?: string;
      isSaved?: unknown;
      sortBy?: string;
      sortDir?: string;
      tags?: unknown;
    };

    const page = Number(q.page ?? 1);
    const pageSize = Number(q.pageSize ?? 20);

    const sessionId = req.sessionData?.id;
    const { items, total } = await ideaRepo.list({
      ...(sessionId !== undefined ? { sessionId } : {}),
      page,
      pageSize,
      ...(typeof q.search === 'string' ? { search: q.search } : {}),
      ...(typeof q.industry === 'string' ? { industry: q.industry } : {}),
      ...(typeof q.businessType === 'string' ? { businessType: q.businessType } : {}),
      ...(typeof q.investmentLevel === 'string' ? { investmentLevel: q.investmentLevel } : {}),
      ...(q.isSaved === true ? { isSaved: true } : q.isSaved === false ? { isSaved: false } : {}),
      ...(typeof q.sortBy === 'string' ? { sortBy: q.sortBy } : {}),
      ...(q.sortDir === 'asc' || q.sortDir === 'desc' ? { sortDir: q.sortDir } : {}),
      ...(Array.isArray(q.tags) ? { tags: q.tags as number[] } : {}),
    });

    const result: PaginatedResult<Record<string, unknown>> = {
      items: items.map((row) => mapIdea(row)),
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    };

    res.json(ok(result));
  } catch (err) {
    next(err);
  }
};

export const getIdea: RequestHandler = async (req, res, next) => {
  try {
    const idea = await ideaRepo.findById(req.params['id'] ?? '');
    if (!idea) return void next(new NotFoundError('Idea not found'));
    const tags = await ideaRepo.getTags(idea.id);
    res.json(ok(mapIdea(idea, tags)));
  } catch (err) {
    next(err);
  }
};

export const deleteIdea: RequestHandler = async (req, res, next) => {
  try {
    const idea = await ideaRepo.findById(req.params['id'] ?? '');
    if (!idea) return void next(new NotFoundError('Idea not found'));
    await ideaRepo.delete(idea.id);
    res.json(ok({ deleted: true }));
  } catch (err) {
    next(err);
  }
};

export const updateIdea: RequestHandler = async (req, res, next) => {
  try {
    const id = req.params['id'] ?? '';
    const idea = await ideaRepo.findById(id);
    if (!idea) return void next(new NotFoundError('Idea not found'));

    const body = req.body as {
      title?: string;
      userNotes?: string;
      userRating?: number;
      tagIds?: number[];
    };

    if (body.title !== undefined || body.userNotes !== undefined || body.userRating !== undefined) {
      await ideaRepo.update(id, {
        ...(body.title !== undefined ? { title: body.title } : {}),
        ...(body.userNotes !== undefined ? { user_notes: body.userNotes } : {}),
        ...(body.userRating !== undefined ? { user_rating: body.userRating } : {}),
      });
    }

    if (body.tagIds !== undefined) {
      await ideaRepo.setTags(id, body.tagIds);
    }

    const updated = await ideaRepo.findById(id);
    if (!updated) return void next(new NotFoundError('Idea not found'));
    const updatedTags = await ideaRepo.getTags(id);
    res.json(ok(mapIdea(updated, updatedTags)));
  } catch (err) {
    next(err);
  }
};

export const saveIdea: RequestHandler = async (req, res, next) => {
  try {
    const id = req.params['id'] ?? '';
    const idea = await ideaRepo.findById(id);
    if (!idea) return void next(new NotFoundError('Idea not found'));
    const newSaved = !idea.is_saved;
    await ideaRepo.setSaved(id, Boolean(newSaved));
    res.json(ok({ is_saved: newSaved }));
  } catch (err) {
    next(err);
  }
};

export const getMessages: RequestHandler = async (req, res, next) => {
  try {
    const id = req.params['id'] ?? '';
    const idea = await ideaRepo.findById(id);
    if (!idea) return void next(new NotFoundError('Idea not found'));
    const messages = await messageRepo.listByIdea(id);
    res.json(ok(messages));
  } catch (err) {
    next(err);
  }
};

export const generateIdea: RequestHandler = async (req, res, next) => {
  try {
    const filters = req.body as FilterInput;
    const sessionId = req.sessionData?.id;
    const rawIp = (req.ip ?? req.socket.remoteAddress ?? 'unknown').replace(/^::ffff:/, '');
    const ipHash = hashIp(rawIp);

    sseStart(res);

    const abortController = new AbortController();
    req.on('close', () => abortController.abort());

    await generationService.generate(filters, sessionId, ipHash, res, abortController.signal);
  } catch (err) {
    next(err);
  }
};

export const chatIdea: RequestHandler = async (req, res, next) => {
  try {
    const id = req.params['id'] ?? '';
    const { message } = req.body as { message: string };

    sseStart(res);
    const abortController = new AbortController();
    req.on('close', () => abortController.abort());

    await chatService.chat(id, message, res, abortController.signal);
  } catch (err) {
    next(err);
  }
};

export const regenerateSection: RequestHandler = async (req, res, next) => {
  try {
    const id = req.params['id'] ?? '';
    const { sectionKey, reason } = req.body as { sectionKey: SectionKey; reason?: string };

    sseStart(res);
    const abortController = new AbortController();
    req.on('close', () => abortController.abort());

    await regenerationService.regenerate(id, sectionKey, reason, res, abortController.signal);
  } catch (err) {
    next(err);
  }
};

export const createVariations: RequestHandler = async (req, res, next) => {
  try {
    const id = req.params['id'] ?? '';
    const sessionId = req.sessionData?.id;

    sseStart(res);
    const abortController = new AbortController();
    req.on('close', () => abortController.abort());

    await variationsService.createVariations(id, sessionId, res, abortController.signal);
  } catch (err) {
    next(err);
  }
};

export const generateLogo: RequestHandler = async (req, res, next) => {
  try {
    const id = req.params['id'] ?? '';
    const logoUrl = await logoService.generateLogo(id);
    res.json(ok({ logoUrl }));
  } catch (err) {
    next(err);
  }
};

export const shareIdea: RequestHandler = async (req, res, next) => {
  try {
    const id = req.params['id'] ?? '';
    const result = await shareService.createShare(id);
    res.json(ok(result));
  } catch (err) {
    next(err);
  }
};

export const revokeShare: RequestHandler = async (req, res, next) => {
  try {
    const id = req.params['id'] ?? '';
    await shareService.revokeShare(id);
    res.json(ok({ revoked: true }));
  } catch (err) {
    next(err);
  }
};
