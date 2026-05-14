import type { RequestHandler } from 'express';
import { pool as getPool } from '@/lib/db';
import { PresetRepository } from '@/repositories/presetRepository';
import { ok } from '@/types/api';
import { NotFoundError } from '@/errors';
import type { FilterInput } from '@/types/filters';

const pool = getPool();
const presetRepo = new PresetRepository(pool);

export const listPresets: RequestHandler = async (req, res, next) => {
  try {
    const sessionId = req.sessionData?.id;
    const presets = await presetRepo.findAll(sessionId);
    res.json(ok(presets));
  } catch (err) {
    next(err);
  }
};

export const createPreset: RequestHandler = async (req, res, next) => {
  try {
    const { name, filters } = req.body as { name: string; filters: FilterInput };
    const sessionId = req.sessionData?.id;
    const preset = await presetRepo.create({
      ...(sessionId !== undefined ? { sessionId } : {}),
      name,
      filters,
    });
    res.status(201).json(ok(preset));
  } catch (err) {
    next(err);
  }
};

export const deletePreset: RequestHandler = async (req, res, next) => {
  try {
    const id = Number(req.params['id']);
    if (isNaN(id)) return void next(new NotFoundError('Preset not found'));
    await presetRepo.delete(id);
    res.json(ok({ deleted: true }));
  } catch (err) {
    next(err);
  }
};
