import type { RequestHandler } from 'express';
import { pool as getPool } from '@/lib/db';
import { IdeaRepository } from '@/repositories/ideaRepository';
import { ExportService } from '@/services/exportService';
import { ValidationError } from '@/errors';

const pool = getPool();
const ideaRepo = new IdeaRepository(pool);
const exportService = new ExportService(ideaRepo);

export const exportIdea: RequestHandler = async (req, res, next) => {
  try {
    const id = req.params['id'] ?? '';
    const rawFormat = req.query['format'];
    const format = typeof rawFormat === 'string' ? rawFormat : 'json';

    if (!['pdf', 'docx', 'markdown', 'json'].includes(format)) {
      return void next(new ValidationError('Invalid format. Use: pdf, docx, markdown, json'));
    }

    const { content, contentType, filename } = await exportService.export(
      id,
      format as 'pdf' | 'docx' | 'markdown' | 'json'
    );

    res.setHeader('Content-Type', contentType);
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

    if (typeof content === 'string') {
      res.send(content);
    } else {
      res.send(content);
    }
  } catch (err) {
    next(err);
  }
};

export const exportPitchDeck: RequestHandler = async (req, res, next) => {
  try {
    const id = req.params['id'] ?? '';
    const { content, contentType, filename } = await exportService.exportPitchDeck(id);

    res.setHeader('Content-Type', contentType);
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(content);
  } catch (err) {
    next(err);
  }
};
