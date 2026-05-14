import type { RequestHandler } from 'express';
import { pool as getPool } from '@/lib/db';
import { ComparisonRepository } from '@/repositories/comparisonRepository';
import { IdeaRepository } from '@/repositories/ideaRepository';
import { ComparisonService } from '@/services/comparisonService';
import { ok } from '@/types/api';
import { mapIdea } from '@/controllers/ideas.controller';

const pool = getPool();
const comparisonRepo = new ComparisonRepository(pool);
const ideaRepo = new IdeaRepository(pool);
const comparisonService = new ComparisonService(comparisonRepo, ideaRepo);

export const createComparison: RequestHandler = async (req, res, next) => {
  try {
    const { ideaIds, name } = req.body as { ideaIds: string[]; name?: string };
    const sessionId = req.sessionData?.id;
    const comparison = await comparisonService.createComparison(ideaIds, name, sessionId);
    res.status(201).json(ok(comparison));
  } catch (err) {
    next(err);
  }
};

export const getComparison: RequestHandler = async (req, res, next) => {
  try {
    const id = req.params['id'] ?? '';
    const { comparison, ideas } = await comparisonService.getComparison(id);
    res.json(ok({ comparison, ideas: ideas.map((r) => mapIdea(r)) }));
  } catch (err) {
    next(err);
  }
};
