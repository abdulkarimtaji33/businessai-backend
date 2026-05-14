import { Router } from 'express';
import { ideasRouter } from '@/routes/ideas.routes';
import { compareRouter } from '@/routes/compare.routes';
import { exportRouter } from '@/routes/export.routes';
import { filtersRouter } from '@/routes/filters.routes';
import { healthRouter } from '@/routes/health.routes';
import { presetsRouter } from '@/routes/presets.routes';
import { shareRouter } from '@/routes/share.routes';
import { statsRouter } from '@/routes/stats.routes';
import { tagsRouter } from '@/routes/tags.routes';

export const apiRouter = Router();

apiRouter.use('/ideas', ideasRouter);
apiRouter.use('/compare', compareRouter);
apiRouter.use('/export', exportRouter);
apiRouter.use('/filters', filtersRouter);
apiRouter.use('/health', healthRouter);
apiRouter.use('/presets', presetsRouter);
apiRouter.use('/share', shareRouter);
apiRouter.use('/stats', statsRouter);
apiRouter.use('/tags', tagsRouter);
