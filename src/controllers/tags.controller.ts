import type { RequestHandler } from 'express';
import { pool as getPool } from '@/lib/db';
import { TagRepository } from '@/repositories/tagRepository';
import { ok } from '@/types/api';

const pool = getPool();
const tagRepo = new TagRepository(pool);

export const listTags: RequestHandler = async (_req, res, next) => {
  try {
    const tags = await tagRepo.findAll();
    res.json(ok(tags));
  } catch (err) {
    next(err);
  }
};

export const createTag: RequestHandler = async (req, res, next) => {
  try {
    const { name, color } = req.body as { name: string; color?: string };
    const tag = await tagRepo.create({ name, ...(color !== undefined ? { color } : {}) });
    res.status(201).json(ok(tag));
  } catch (err) {
    next(err);
  }
};
