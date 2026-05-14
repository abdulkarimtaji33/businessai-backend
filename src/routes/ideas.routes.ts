import { Router } from 'express';
import { z } from 'zod';
import { validate } from '@/middleware/validate';
import { rateLimitMiddleware } from '@/middleware/rateLimit';
import { budgetCheckMiddleware } from '@/middleware/budget';
import {
  listIdeas,
  getIdea,
  deleteIdea,
  updateIdea,
  saveIdea,
  getMessages,
  generateIdea,
  suggestConcept,
  chatIdea,
  regenerateSection,
  createVariations,
  generateLogo,
  shareIdea,
  revokeShare,
} from '@/controllers/ideas.controller';
import { FilterInputSchema } from '@/types/filters';
import { SECTION_KEYS } from '@/constants/sections';

export const ideasRouter = Router();

const updateSchema = z.object({
  title: z.string().min(1).max(255).optional(),
  userNotes: z.string().max(5000).optional(),
  userRating: z.number().int().min(1).max(5).optional(),
  tagIds: z.array(z.number().int()).optional(),
});

const chatSchema = z.object({
  message: z.string().min(1).max(5000),
});

const regenerateSchema = z.object({
  sectionKey: z.enum(SECTION_KEYS as [string, ...string[]]),
  reason: z.string().max(500).optional(),
});

ideasRouter.get('/', listIdeas);
ideasRouter.post('/suggest-concept', suggestConcept);
ideasRouter.get('/:id', getIdea);
ideasRouter.delete('/:id', deleteIdea);
ideasRouter.patch('/:id', validate(updateSchema), updateIdea);
ideasRouter.patch('/:id/save', saveIdea);
ideasRouter.get('/:id/messages', getMessages);

ideasRouter.post(
  '/generate',
  rateLimitMiddleware(),
  budgetCheckMiddleware(),
  validate(FilterInputSchema),
  generateIdea
);

ideasRouter.post('/:id/chat', validate(chatSchema), chatIdea);
ideasRouter.post('/:id/regenerate-section', validate(regenerateSchema), regenerateSection);
ideasRouter.post('/:id/variations', rateLimitMiddleware(), budgetCheckMiddleware(), createVariations);
ideasRouter.post('/:id/logo', generateLogo);
ideasRouter.post('/:id/share', shareIdea);
ideasRouter.delete('/:id/share', revokeShare);
