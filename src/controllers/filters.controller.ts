import type { RequestHandler } from 'express';
import { FILTER_OPTIONS } from '@/constants/filters';
import { ok } from '@/types/api';

export const getFilters: RequestHandler = (_req, res) => {
  res.json(ok(FILTER_OPTIONS));
};
