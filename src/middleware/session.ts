import type { RequestHandler } from 'express';
import { config } from '@/config';
import { parseSessionCookie, createSessionCookie } from '@/lib/session';
import { hashIp, generateToken } from '@/lib/crypto';
import { SessionRepository } from '@/repositories/sessionRepository';
import { pool as getPool } from '@/lib/db';
import logger from '@/lib/logger';

const sessionRepo = new SessionRepository(getPool());

export const sessionMiddleware: RequestHandler = async (req, res, next) => {
  try {
    const rawCookie: unknown = req.cookies[config.SESSION_COOKIE_NAME];
    const cookieStr = typeof rawCookie === 'string' ? rawCookie : null;

    const ip =
      (req.ip ?? req.socket.remoteAddress ?? 'unknown').replace(
        /^::ffff:/,
        ''
      );
    const ipHash = hashIp(ip);
    const userAgent = req.headers['user-agent'] ?? null;

    if (cookieStr) {
      const sessionId = parseSessionCookie(cookieStr, config.SESSION_SECRET);
      if (sessionId) {
        const session = await sessionRepo.findById(sessionId);
        if (session) {
          req.sessionData = session;
          await sessionRepo.touch(sessionId);
          const refreshed = createSessionCookie(sessionId, config.SESSION_SECRET);
          res.cookie(config.SESSION_COOKIE_NAME, refreshed, cookieOptions());
          return next();
        }
      }
    }

    // Create a new session
    const id = generateToken(16);
    const session = await sessionRepo.create({
      id,
      ...(userAgent !== null ? { userAgent } : {}),
      ...(ipHash ? { ipHash } : {}),
    });
    req.sessionData = session;
    const signed = createSessionCookie(id, config.SESSION_SECRET);
    res.cookie(config.SESSION_COOKIE_NAME, signed, cookieOptions());
    next();
  } catch (err) {
    logger.warn({ err }, 'Session middleware error — continuing without session');
    next();
  }
};

function cookieOptions() {
  return {
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: config.NODE_ENV === 'production',
    maxAge: 365 * 24 * 60 * 60 * 1000, // 1 year
    ...(config.COOKIE_DOMAIN ? { domain: config.COOKIE_DOMAIN } : {}),
  };
}
