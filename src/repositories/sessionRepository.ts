import type { Pool } from 'mysql2/promise';
import type { RowDataPacket } from 'mysql2';
import type { SessionRow } from '@/types/idea';

export class SessionRepository {
  constructor(private readonly pool: Pool) {}

  async findById(id: string): Promise<SessionRow | null> {
    const [rows] = await this.pool.execute<RowDataPacket[]>(
      'SELECT * FROM sessions WHERE id = ?',
      [id]
    );
    const result = rows as unknown as SessionRow[];
    return result[0] ?? null;
  }

  async create(data: {
    id: string;
    userAgent?: string;
    ipHash?: string;
  }): Promise<SessionRow> {
    await this.pool.execute(
      'INSERT INTO sessions (id, user_agent, ip_hash) VALUES (?, ?, ?)',
      [data.id, data.userAgent ?? null, data.ipHash ?? null]
    );
    const row = await this.findById(data.id);
    if (!row) throw new Error('Failed to create session');
    return row;
  }

  async touch(id: string): Promise<void> {
    await this.pool.execute(
      'UPDATE sessions SET last_seen = NOW() WHERE id = ?',
      [id]
    );
  }
}
