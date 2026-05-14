import type { RequestHandler } from 'express';
import { config } from '@/config';
import { hashIp } from '@/lib/crypto';
import { GenerationLogRepository } from '@/repositories/generationLogRepository';
import { RateLimitError } from '@/errors';
import { pool as getPool } from '@/lib/db';

const logRepo = new GenerationLogRepository(getPool());

export function rateLimitMiddleware(): RequestHandler {
  return async (req, _res, next) => {
    try {
      const since = new Date(Date.now() - 60 * 60 * 1000); // last 1 hour

      const sessionId = req.sessionData?.id;
      if (sessionId) {
        const count = await logRepo.countBySession(sessionId, since);
        if (count >= config.RATE_LIMIT_PER_HOUR) {
          return next(new RateLimitError(3600));
        }
      }

      const ip =
        (req.ip ?? req.socket.remoteAddress ?? 'unknown').replace(
          /^::ffff:/,
          ''
        );
      const ipHash = hashIp(ip);
      const ipCount = await logRepo.countByIp(ipHash, since);
      if (ipCount >= config.RATE_LIMIT_PER_HOUR) {
        return next(new RateLimitError(3600));
      }

      next();
    } catch (err) {
      next(err);
    }
  };
}
