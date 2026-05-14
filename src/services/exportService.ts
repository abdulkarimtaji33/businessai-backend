import type { IdeaRepository } from '@/repositories/ideaRepository';
import type { BusinessReport } from '@/types/idea';
import { reportToMarkdown } from '@/lib/markdown';
import { reportToDocx } from '@/lib/docx';
import { reportToHtml } from '@/lib/pdf/report';
import { pitchDeckToHtml } from '@/lib/pdf/pitchDeck';
import { NotFoundError } from '@/errors';

export class ExportService {
  constructor(private readonly ideaRepo: IdeaRepository) {}

  async export(
    ideaId: string,
    format: 'pdf' | 'docx' | 'markdown' | 'json'
  ): Promise<{ content: Buffer | string; contentType: string; filename: string }> {
    const idea = await this.ideaRepo.findById(ideaId);
    if (!idea) throw new NotFoundError('Idea not found');

    let report: BusinessReport = {};
    try {
      report = JSON.parse(idea.report) as BusinessReport;
    } catch {
      // empty
    }

    const safeTitle = idea.title
      .replace(/[^a-z0-9]/gi, '-')
      .replace(/-+/g, '-')
      .toLowerCase()
      .slice(0, 60);

    switch (format) {
      case 'json': {
        const json = JSON.stringify({ idea, report }, null, 2);
        return {
          content: json,
          contentType: 'application/json',
          filename: `${safeTitle}.json`,
        };
      }

      case 'markdown': {
        const md = reportToMarkdown(idea, report);
        return {
          content: md,
          contentType: 'text/markdown; charset=utf-8',
          filename: `${safeTitle}.md`,
        };
      }

      case 'docx': {
        const buf = await reportToDocx(idea, report);
        return {
          content: buf,
          contentType:
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          filename: `${safeTitle}.docx`,
        };
      }

      case 'pdf': {
        // Return HTML — the client can print-to-PDF or the frontend can use a
        // headless browser. This keeps the backend dependency footprint small.
        const html = reportToHtml(idea, report);
        return {
          content: html,
          contentType: 'text/html; charset=utf-8',
          filename: `${safeTitle}.html`,
        };
      }
    }
  }

  async exportPitchDeck(ideaId: string): Promise<{
    content: string;
    contentType: string;
    filename: string;
  }> {
    const idea = await this.ideaRepo.findById(ideaId);
    if (!idea) throw new NotFoundError('Idea not found');

    let report: BusinessReport = {};
    try {
      report = JSON.parse(idea.report) as BusinessReport;
    } catch {
      // empty
    }

    const safeTitle = idea.title
      .replace(/[^a-z0-9]/gi, '-')
      .replace(/-+/g, '-')
      .toLowerCase()
      .slice(0, 60);

    const html = pitchDeckToHtml(idea, report);
    return {
      content: html,
      contentType: 'text/html; charset=utf-8',
      filename: `${safeTitle}-pitch-deck.html`,
    };
  }
}
