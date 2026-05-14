import type { RequestHandler } from 'express';
import { query } from '@/lib/db';
import { config } from '@/config';
import { ok } from '@/types/api';
import { GenerationLogRepository } from '@/repositories/generationLogRepository';
import { pool as getPool } from '@/lib/db';
import logger from '@/lib/logger';

const logRepo = new GenerationLogRepository(getPool());

export const healthCheck: RequestHandler = async (_req, res) => {
  let dbOk = false;
  let dailySpend = 0;

  try {
    await query('SELECT 1');
    dbOk = true;
  } catch (err) {
    logger.warn({ err }, 'Health check: DB ping failed');
  }

  try {
    const todayMidnight = new Date();
    todayMidnight.setHours(0, 0, 0, 0);
    dailySpend = await logRepo.dailySpend(todayMidnight);
  } catch {
    // non-fatal
  }

  const openaiKeyPresent = config.OPENAI_API_KEY.length > 0;

  res.status(dbOk ? 200 : 503).json(
    ok({
      status: dbOk ? 'ok' : 'degraded',
      db: dbOk,
      openaiKeyPresent,
      dailySpendUsd: dailySpend,
      budgetUsd: config.DAILY_OPENAI_BUDGET_USD,
    })
  );
};
