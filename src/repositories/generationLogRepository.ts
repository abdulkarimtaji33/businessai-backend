import type { Pool } from 'mysql2/promise';
import type { RowDataPacket } from 'mysql2';

export class GenerationLogRepository {
  constructor(private readonly pool: Pool) {}

  async create(data: {
    sessionId?: string;
    ipHash?: string;
    ideaId?: string;
    costUsd?: number;
  }): Promise<void> {
    await this.pool.execute(
      `INSERT INTO generation_log (session_id, ip_hash, idea_id, cost_usd)
       VALUES (?, ?, ?, ?)`,
      [
        data.sessionId ?? null,
        data.ipHash ?? null,
        data.ideaId ?? null,
        data.costUsd ?? null,
      ]
    );
  }

  async countBySession(sessionId: string, since: Date): Promise<number> {
    const [rows] = await this.pool.execute<RowDataPacket[]>(
      'SELECT COUNT(*) AS cnt FROM generation_log WHERE session_id = ? AND created_at >= ?',
      [sessionId, since]
    );
    const result = rows as unknown as Array<{ cnt: number }>;
    return result[0]?.cnt ?? 0;
  }

  async countByIp(ipHash: string, since: Date): Promise<number> {
    const [rows] = await this.pool.execute<RowDataPacket[]>(
      'SELECT COUNT(*) AS cnt FROM generation_log WHERE ip_hash = ? AND created_at >= ?',
      [ipHash, since]
    );
    const result = rows as unknown as Array<{ cnt: number }>;
    return result[0]?.cnt ?? 0;
  }

  async dailySpend(since: Date): Promise<number> {
    const [rows] = await this.pool.execute<RowDataPacket[]>(
      'SELECT COALESCE(SUM(cost_usd), 0) AS total FROM generation_log WHERE created_at >= ?',
      [since]
    );
    const result = rows as unknown as Array<{ total: number }>;
    return result[0]?.total ?? 0;
  }
}
