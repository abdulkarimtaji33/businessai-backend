import { Router } from 'express';
import { z } from 'zod';
import { validate } from '@/middleware/validate';
import { listPresets, createPreset, deletePreset } from '@/controllers/presets.controller';
import { FilterInputSchema } from '@/types/filters';

export const presetsRouter = Router();

const createSchema = z.object({
  name: z.string().min(1).max(128),
  filters: FilterInputSchema,
});

presetsRouter.get('/', listPresets);
presetsRouter.post('/', validate(createSchema), createPreset);
presetsRouter.delete('/:id', deletePreset);
