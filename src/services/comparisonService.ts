import type { ComparisonRepository } from '@/repositories/comparisonRepository';
import type { IdeaRepository } from '@/repositories/ideaRepository';
import type { ComparisonRow, IdeaRow } from '@/types/idea';
import { NotFoundError } from '@/errors';

export class ComparisonService {
  constructor(
    private readonly comparisonRepo: ComparisonRepository,
    private readonly ideaRepo: IdeaRepository
  ) {}

  async createComparison(
    ideaIds: string[],
    name: string | undefined,
    sessionId: string | undefined
  ): Promise<ComparisonRow> {
    // Verify all ideas exist
    for (const id of ideaIds) {
      const idea = await this.ideaRepo.findById(id);
      if (!idea) throw new NotFoundError(`Idea not found: ${id}`);
    }

    return this.comparisonRepo.create({
      ...(sessionId !== undefined ? { sessionId } : {}),
      ...(name !== undefined ? { name } : {}),
      ideaIds,
    });
  }

  async getComparison(id: string): Promise<{ comparison: ComparisonRow; ideas: IdeaRow[] }> {
    const comparison = await this.comparisonRepo.findById(id);
    if (!comparison) throw new NotFoundError('Comparison not found');

    let ideaIds: string[] = [];
    try {
      ideaIds = JSON.parse(comparison.idea_ids) as string[];
    } catch {
      ideaIds = [];
    }

    const ideas: IdeaRow[] = [];
    for (const ideaId of ideaIds) {
      const idea = await this.ideaRepo.findById(ideaId);
      if (idea) ideas.push(idea);
    }

    return { comparison, ideas };
  }
}
