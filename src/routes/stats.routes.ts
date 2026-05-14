import { Router } from 'express';
import { getStats } from '@/controllers/stats.controller';

export const statsRouter = Router();

statsRouter.get('/', getStats);
