import type { ErrorRequestHandler } from 'express';
import { AppError } from '@/errors/AppError';
import { RateLimitError } from '@/errors';
import logger from '@/lib/logger';

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof RateLimitError) {
    res.setHeader('Retry-After', String(err.retryAfterSeconds));
    res.status(err.statusCode).json({
      ok: false,
      error: { code: err.code, message: err.message },
    });
    return;
  }

  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      ok: false,
      error: {
        code: err.code,
        message: err.message,
        ...(err.details !== undefined ? { details: err.details } : {}),
      },
    });
    return;
  }

  // Unknown error
  logger.error({ err }, 'Unhandled error');
  res.status(500).json({
    ok: false,
    error: { code: 'internal_error', message: 'An unexpected error occurred' },
  });
};
