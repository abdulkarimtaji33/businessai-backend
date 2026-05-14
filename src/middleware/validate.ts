import type { RequestHandler } from 'express';
import type { ZodSchema } from 'zod';
import { ValidationError } from '@/errors';

export function validate<T>(
  schema: ZodSchema<T>,
  source: 'body' | 'query' | 'params' = 'body'
): RequestHandler {
  return (req, _res, next) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      return next(new ValidationError('Invalid request', result.error.flatten()));
    }
    if (source === 'body') {
      req.body = result.data;
    }
    next();
  };
}
