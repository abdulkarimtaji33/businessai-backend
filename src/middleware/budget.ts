import type { RequestHandler } from 'express';
import { config } from '@/config';
import { GenerationLogRepository } from '@/repositories/generationLogRepository';
import { BudgetExceededError } from '@/errors';
import { pool as getPool } from '@/lib/db';

const logRepo = new GenerationLogRepository(getPool());

export function budgetCheckMiddleware(): RequestHandler {
  return async (_req, _res, next) => {
    try {
      const todayMidnight = new Date();
      todayMidnight.setHours(0, 0, 0, 0);

      const dailySpend = await logRepo.dailySpend(todayMidnight);
      if (dailySpend >= config.DAILY_OPENAI_BUDGET_USD) {
        return next(new BudgetExceededError());
      }

      next();
    } catch (err) {
      next(err);
    }
  };
}
