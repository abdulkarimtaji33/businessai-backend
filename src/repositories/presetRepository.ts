import type { Pool } from 'mysql2/promise';
import type { RowDataPacket } from 'mysql2';
import type { PresetRow } from '@/types/idea';

export class PresetRepository {
  constructor(private readonly pool: Pool) {}

  async findAll(sessionId?: string): Promise<PresetRow[]> {
    if (sessionId !== undefined) {
      const [rows] = await this.pool.execute<RowDataPacket[]>(
        'SELECT * FROM filter_presets WHERE session_id = ? OR session_id IS NULL ORDER BY created_at DESC',
        [sessionId]
      );
      return rows as unknown as PresetRow[];
    }
    const [rows] = await this.pool.execute<RowDataPacket[]>(
      'SELECT * FROM filter_presets ORDER BY created_at DESC'
    );
    return rows as unknown as PresetRow[];
  }

  async create(data: {
    sessionId?: string;
    name: string;
    filters: unknown;
  }): Promise<PresetRow> {
    const [result] = await this.pool.execute(
      'INSERT INTO filter_presets (session_id, name, filters) VALUES (?, ?, ?)',
      [data.sessionId ?? null, data.name, JSON.stringify(data.filters)]
    );
    const insertResult = result as { insertId: number };
    const [rows] = await this.pool.execute<RowDataPacket[]>(
      'SELECT * FROM filter_presets WHERE id = ?',
      [insertResult.insertId]
    );
    const presets = rows as unknown as PresetRow[];
    const preset = presets[0];
    if (!preset) throw new Error('Failed to create preset');
    return preset;
  }

  async delete(id: number): Promise<void> {
    await this.pool.execute('DELETE FROM filter_presets WHERE id = ?', [id]);
  }
}
