import { Router } from 'express';
import { z } from 'zod';
import { validate } from '@/middleware/validate';
import { createComparison, getComparison } from '@/controllers/compare.controller';

export const compareRouter = Router();

const createSchema = z.object({
  ideaIds: z.array(z.string()).min(2).max(4),
  name: z.string().max(255).optional(),
});

compareRouter.post('/', validate(createSchema), createComparison);
compareRouter.get('/:id', getComparison);
