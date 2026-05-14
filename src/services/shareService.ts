import type { IdeaRepository } from '@/repositories/ideaRepository';
import type { IdeaRow } from '@/types/idea';
import { generateToken } from '@/lib/crypto';
import { config } from '@/config';
import { NotFoundError } from '@/errors';

export class ShareService {
  constructor(private readonly ideaRepo: IdeaRepository) {}

  async createShare(
    ideaId: string
  ): Promise<{ shareToken: string; shareUrl: string }> {
    const idea = await this.ideaRepo.findById(ideaId);
    if (!idea) throw new NotFoundError('Idea not found');

    // Reuse existing token if already shared
    const shareToken = idea.share_token ?? generateToken(32);
    await this.ideaRepo.update(ideaId, {
      share_token: shareToken,
      is_public: 1,
    });

    const shareUrl = `${config.FRONTEND_ORIGIN}/share/${shareToken}`;
    return { shareToken, shareUrl };
  }

  async revokeShare(ideaId: string): Promise<void> {
    const idea = await this.ideaRepo.findById(ideaId);
    if (!idea) throw new NotFoundError('Idea not found');

    await this.ideaRepo.update(ideaId, {
      share_token: null,
      is_public: 0,
    });
  }

  async getByToken(token: string): Promise<IdeaRow> {
    const idea = await this.ideaRepo.findByShareToken(token);
    if (!idea) throw new NotFoundError('Shared idea not found');
    return idea;
  }
}
