import type { Pool } from 'mysql2/promise';
import type { RowDataPacket } from 'mysql2';
import type { IdeaMessage } from '@/types/idea';

export class MessageRepository {
  constructor(private readonly pool: Pool) {}

  async create(data: {
    ideaId: string;
    role: 'user' | 'assistant';
    content: string;
    tokens?: number;
  }): Promise<IdeaMessage> {
    const [result] = await this.pool.execute(
      'INSERT INTO idea_messages (idea_id, role, content, tokens) VALUES (?, ?, ?, ?)',
      [data.ideaId, data.role, data.content, data.tokens ?? null]
    );
    const insertResult = result as { insertId: number };
    const [rows] = await this.pool.execute<RowDataPacket[]>(
      'SELECT * FROM idea_messages WHERE id = ?',
      [insertResult.insertId]
    );
    const messages = rows as unknown as IdeaMessage[];
    const msg = messages[0];
    if (!msg) throw new Error('Failed to create message');
    return msg;
  }

  async listByIdea(ideaId: string): Promise<IdeaMessage[]> {
    const [rows] = await this.pool.execute<RowDataPacket[]>(
      'SELECT * FROM idea_messages WHERE idea_id = ? ORDER BY created_at ASC',
      [ideaId]
    );
    return rows as unknown as IdeaMessage[];
  }

  async deleteByIdea(ideaId: string): Promise<void> {
    await this.pool.execute('DELETE FROM idea_messages WHERE idea_id = ?', [
      ideaId,
    ]);
  }
}
