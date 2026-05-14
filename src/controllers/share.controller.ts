import type { RequestHandler } from 'express';
import { pool as getPool } from '@/lib/db';
import { IdeaRepository } from '@/repositories/ideaRepository';
import { ShareService } from '@/services/shareService';
import { ok } from '@/types/api';
import { mapIdea } from '@/controllers/ideas.controller';

const pool = getPool();
const ideaRepo = new IdeaRepository(pool);
const shareService = new ShareService(ideaRepo);

export const getSharedIdea: RequestHandler = async (req, res, next) => {
  try {
    const token = req.params['token'] ?? '';
    const idea = await shareService.getByToken(token);
    const tags = await ideaRepo.getTags(idea.id);
    res.json(ok(mapIdea(idea, tags)));
  } catch (err) {
    next(err);
  }
};
