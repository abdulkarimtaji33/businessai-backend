import { Router } from 'express';
import { exportIdea, exportPitchDeck } from '@/controllers/export.controller';

export const exportRouter = Router();

exportRouter.get('/:id/pitch-deck', exportPitchDeck);
exportRouter.get('/:id', exportIdea);
