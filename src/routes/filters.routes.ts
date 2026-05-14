import { Router } from 'express';
import { getFilters } from '@/controllers/filters.controller';

export const filtersRouter = Router();

filtersRouter.get('/', getFilters);
