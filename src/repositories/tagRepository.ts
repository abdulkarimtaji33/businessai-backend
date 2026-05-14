import type { Pool } from 'mysql2/promise';
import type { RowDataPacket } from 'mysql2';
import type { TagRow } from '@/types/idea';

export class TagRepository {
  constructor(private readonly pool: Pool) {}

  async findAll(): Promise<TagRow[]> {
    const [rows] = await this.pool.execute<RowDataPacket[]>(
      'SELECT * FROM tags ORDER BY name ASC'
    );
    return rows as unknown as TagRow[];
  }

  async findById(id: number): Promise<TagRow | null> {
    const [rows] = await this.pool.execute<RowDataPacket[]>(
      'SELECT * FROM tags WHERE id = ?',
      [id]
    );
    const result = rows as unknown as TagRow[];
    return result[0] ?? null;
  }

  async findByName(name: string): Promise<TagRow | null> {
    const [rows] = await this.pool.execute<RowDataPacket[]>(
      'SELECT * FROM tags WHERE name = ?',
      [name]
    );
    const result = rows as unknown as TagRow[];
    return result[0] ?? null;
  }

  async create(data: { name: string; color?: string }): Promise<TagRow> {
    const [result] = await this.pool.execute(
      'INSERT INTO tags (name, color) VALUES (?, ?)',
      [data.name, data.color ?? null]
    );
    const insertResult = result as { insertId: number };
    const row = await this.findById(insertResult.insertId);
    if (!row) throw new Error('Failed to create tag');
    return row;
  }

  async delete(id: number): Promise<void> {
    await this.pool.execute('DELETE FROM tags WHERE id = ?', [id]);
  }
}
