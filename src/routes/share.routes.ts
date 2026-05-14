import { Router } from 'express';
import { getSharedIdea } from '@/controllers/share.controller';

export const shareRouter = Router();

shareRouter.get('/:token', getSharedIdea);
