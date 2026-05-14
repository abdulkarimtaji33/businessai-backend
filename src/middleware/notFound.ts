import type { RequestHandler } from 'express';

export const notFoundHandler: RequestHandler = (_req, res) => {
  res.status(404).json({
    ok: false,
    error: { code: 'not_found', message: 'Route not found' },
  });
};
