import type { Pool } from 'mysql2/promise';
import type { RowDataPacket } from 'mysql2';

export interface SectionHistoryRow {
  id: number;
  idea_id: string;
  section_key: string;
  previous_value: unknown;
  new_value: unknown;
  reason: string | null;
  created_at: Date;
}

export class SectionHistoryRepository {
  constructor(private readonly pool: Pool) {}

  async create(data: {
    ideaId: string;
    sectionKey: string;
    previousValue: unknown;
    newValue: unknown;
    reason?: string;
  }): Promise<void> {
    await this.pool.execute(
      `INSERT INTO idea_section_history (idea_id, section_key, previous_value, new_value, reason)
       VALUES (?, ?, ?, ?, ?)`,
      [
        data.ideaId,
        data.sectionKey,
        JSON.stringify(data.previousValue),
        JSON.stringify(data.newValue),
        data.reason ?? null,
      ]
    );
  }

  async listByIdea(ideaId: string): Promise<SectionHistoryRow[]> {
    const [rows] = await this.pool.execute<RowDataPacket[]>(
      'SELECT * FROM idea_section_history WHERE idea_id = ? ORDER BY created_at ASC',
      [ideaId]
    );
    const raw = rows as unknown as Array<
      Omit<SectionHistoryRow, 'previous_value' | 'new_value'> & {
        previous_value: string;
        new_value: string;
      }
    >;
    return raw.map((r) => ({
      ...r,
      previous_value: (() => {
        try {
          return JSON.parse(r.previous_value) as unknown;
        } catch {
          return r.previous_value;
        }
      })(),
      new_value: (() => {
        try {
          return JSON.parse(r.new_value) as unknown;
        } catch {
          return r.new_value;
        }
      })(),
    }));
  }
}
