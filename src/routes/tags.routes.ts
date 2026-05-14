import { Router } from 'express';
import { z } from 'zod';
import { validate } from '@/middleware/validate';
import { listTags, createTag } from '@/controllers/tags.controller';

export const tagsRouter = Router();

const createSchema = z.object({
  name: z.string().min(1).max(64),
  color: z.string().max(16).optional(),
});

tagsRouter.get('/', listTags);
tagsRouter.post('/', validate(createSchema), createTag);
