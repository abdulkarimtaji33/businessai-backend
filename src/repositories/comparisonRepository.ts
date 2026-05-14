import type { Pool } from 'mysql2/promise';
import type { RowDataPacket } from 'mysql2';
import type { ComparisonRow } from '@/types/idea';
import { generateToken } from '@/lib/crypto';

export class ComparisonRepository {
  constructor(private readonly pool: Pool) {}

  async create(data: {
    sessionId?: string;
    name?: string;
    ideaIds: string[];
  }): Promise<ComparisonRow> {
    const id = generateToken(16);
    await this.pool.execute(
      'INSERT INTO comparisons (id, session_id, name, idea_ids) VALUES (?, ?, ?, ?)',
      [
        id,
        data.sessionId ?? null,
        data.name ?? null,
        JSON.stringify(data.ideaIds),
      ]
    );
    const row = await this.findById(id);
    if (!row) throw new Error('Failed to create comparison');
    return row;
  }

  async findById(id: string): Promise<ComparisonRow | null> {
    const [rows] = await this.pool.execute<RowDataPacket[]>(
      'SELECT * FROM comparisons WHERE id = ?',
      [id]
    );
    const result = rows as unknown as ComparisonRow[];
    return result[0] ?? null;
  }

  async listBySession(sessionId: string): Promise<ComparisonRow[]> {
    const [rows] = await this.pool.execute<RowDataPacket[]>(
      'SELECT * FROM comparisons WHERE session_id = ? ORDER BY created_at DESC',
      [sessionId]
    );
    return rows as unknown as ComparisonRow[];
  }
}
