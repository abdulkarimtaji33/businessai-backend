import type { RequestHandler } from 'express';
import { pool as getPool } from '@/lib/db';
import { StatsService } from '@/services/statsService';
import { ok } from '@/types/api';

const pool = getPool();
const statsService = new StatsService(pool);

export const getStats: RequestHandler = async (_req, res, next) => {
  try {
    const stats = await statsService.getStats();
    res.json(ok(stats));
  } catch (err) {
    next(err);
  }
};
