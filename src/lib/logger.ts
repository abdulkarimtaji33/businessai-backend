import pino from 'pino';
import { config } from '@/config';

/**
 * Application-wide logger.
 * JSON output only — no pino-pretty transport (keeps the dependency list lean
 * and ensures structured logs in all environments including production).
 */
const logger = pino({
  level: config.LOG_LEVEL,
  // Redact sensitive fields from log output
  redact: {
    paths: ['req.headers.authorization', 'req.headers.cookie', '*.password', '*.apiKey'],
    censor: '[REDACTED]',
  },
  serializers: {
    err: pino.stdSerializers.err,
    req: pino.stdSerializers.req,
    res: pino.stdSerializers.res,
  },
  base: {
    env: config.NODE_ENV,
  },
});

export default logger;
