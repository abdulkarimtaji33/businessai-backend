import type { Pool } from 'mysql2/promise';
import type { RowDataPacket } from 'mysql2';
import type { IdeaRow, TagRow } from '@/types/idea';
import type { FilterInput } from '@/types/filters';

export class IdeaRepository {
  constructor(private readonly pool: Pool) {}

  async create(data: {
    id: string;
    sessionId?: string;
    title: string;
    filters: FilterInput;
    status?: string;
  }): Promise<IdeaRow> {
    const status = data.status ?? 'generating';
    await this.pool.execute(
      `INSERT INTO ideas (id, session_id, title, filters, status, report)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        data.id,
        data.sessionId ?? null,
        data.title,
        JSON.stringify(data.filters),
        status,
        '{}',
      ]
    );
    const row = await this.findById(data.id);
    if (!row) throw new Error('Failed to create idea');
    return row;
  }

  async findById(id: string): Promise<IdeaRow | null> {
    const [rows] = await this.pool.execute<RowDataPacket[]>(
      'SELECT * FROM ideas WHERE id = ?',
      [id]
    );
    const result = rows as unknown as IdeaRow[];
    return result[0] ?? null;
  }

  async update(
    id: string,
    data: Partial<{
      title: string;
      tagline: string | null;
      report: string;
      status: string;
      error_message: string | null;
      logo_url: string | null;
      model_used: string;
      prompt_tokens: number;
      completion_tokens: number;
      cost_usd: number;
      industry: string | null;
      business_type: string | null;
      investment_level: string | null;
      feasibility_score: number | null;
      parent_id: string | null;
      slug: string | null;
      share_token: string | null;
      is_public: number;
      user_rating: number | null;
      user_notes: string | null;
      saved_at: Date | null;
      is_saved: number;
    }>
  ): Promise<void> {
    const entries = Object.entries(data).filter(([, v]) => v !== undefined);
    if (entries.length === 0) return;
    const setClauses = entries.map(([k]) => `${k} = ?`).join(', ');
    const values = entries.map(([, v]) => v);
    await this.pool.execute(
      `UPDATE ideas SET ${setClauses}, updated_at = NOW() WHERE id = ?`,
      [...values, id]
    );
  }

  async list(params: {
    sessionId?: string;
    page: number;
    pageSize: number;
    search?: string;
    industry?: string;
    businessType?: string;
    investmentLevel?: string;
    isSaved?: boolean;
    sortBy?: string;
    sortDir?: 'asc' | 'desc';
    tags?: number[];
  }): Promise<{ items: IdeaRow[]; total: number }> {
    const conditions: string[] = ['1=1'];
    const values: unknown[] = [];

    if (params.sessionId !== undefined) {
      conditions.push('i.session_id = ?');
      values.push(params.sessionId);
    }
    if (params.search !== undefined && params.search.trim() !== '') {
      conditions.push('(i.title LIKE ? OR i.tagline LIKE ?)');
      const term = `%${params.search}%`;
      values.push(term, term);
    }
    if (params.industry !== undefined) {
      conditions.push('i.industry = ?');
      values.push(params.industry);
    }
    if (params.businessType !== undefined) {
      conditions.push('i.business_type = ?');
      values.push(params.businessType);
    }
    if (params.investmentLevel !== undefined) {
      conditions.push('i.investment_level = ?');
      values.push(params.investmentLevel);
    }
    if (params.isSaved !== undefined) {
      conditions.push('i.is_saved = ?');
      values.push(params.isSaved ? 1 : 0);
    }

    let joinClause = '';
    if (params.tags && params.tags.length > 0) {
      joinClause =
        'JOIN idea_tags it ON it.idea_id = i.id AND it.tag_id IN (' +
        params.tags.map(() => '?').join(',') +
        ')';
      values.unshift(...params.tags);
    }

    const whereClause = conditions.join(' AND ');
    const allowedSorts: Record<string, string> = {
      created_at: 'i.created_at',
      updated_at: 'i.updated_at',
      title: 'i.title',
      feasibility_score: 'i.feasibility_score',
      user_rating: 'i.user_rating',
    };
    const sortCol = allowedSorts[params.sortBy ?? 'created_at'] ?? 'i.created_at';
    const sortDir = params.sortDir === 'asc' ? 'ASC' : 'DESC';

    const offset = (params.page - 1) * params.pageSize;

    const countSql = `SELECT COUNT(DISTINCT i.id) AS total FROM ideas i ${joinClause} WHERE ${whereClause}`;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [countRows] = await this.pool.execute<RowDataPacket[]>(countSql, values as any[]);
    const countResult = countRows as unknown as Array<{ total: number }>;
    const total = countResult[0]?.total ?? 0;

    const dataSql = `SELECT DISTINCT i.* FROM ideas i ${joinClause} WHERE ${whereClause} ORDER BY ${sortCol} ${sortDir} LIMIT ? OFFSET ?`;
    const pageValues = [...values, params.pageSize, offset];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [dataRows] = await this.pool.execute<RowDataPacket[]>(dataSql, pageValues as any[]);
    const items = dataRows as unknown as IdeaRow[];
    return { items, total };
  }

  async delete(id: string): Promise<void> {
    await this.pool.execute('DELETE FROM ideas WHERE id = ?', [id]);
  }

  async setSaved(id: string, saved: boolean): Promise<void> {
    await this.pool.execute(
      'UPDATE ideas SET is_saved = ?, saved_at = ?, updated_at = NOW() WHERE id = ?',
      [saved ? 1 : 0, saved ? new Date() : null, id]
    );
  }

  async setRating(id: string, rating: number): Promise<void> {
    await this.pool.execute(
      'UPDATE ideas SET user_rating = ?, updated_at = NOW() WHERE id = ?',
      [rating, id]
    );
  }

  async setNotes(id: string, notes: string): Promise<void> {
    await this.pool.execute(
      'UPDATE ideas SET user_notes = ?, updated_at = NOW() WHERE id = ?',
      [notes, id]
    );
  }

  async findByShareToken(token: string): Promise<IdeaRow | null> {
    const [rows] = await this.pool.execute<RowDataPacket[]>(
      'SELECT * FROM ideas WHERE share_token = ? AND is_public = 1',
      [token]
    );
    const result = rows as unknown as IdeaRow[];
    return result[0] ?? null;
  }

  async getTags(ideaId: string): Promise<TagRow[]> {
    const [rows] = await this.pool.execute<RowDataPacket[]>(
      `SELECT t.* FROM tags t
       JOIN idea_tags it ON it.tag_id = t.id
       WHERE it.idea_id = ?`,
      [ideaId]
    );
    return rows as unknown as TagRow[];
  }

  async setTags(ideaId: string, tagIds: number[]): Promise<void> {
    const conn = await this.pool.getConnection();
    try {
      await conn.beginTransaction();
      await conn.execute('DELETE FROM idea_tags WHERE idea_id = ?', [ideaId]);
      if (tagIds.length > 0) {
        const placeholders = tagIds.map(() => '(?, ?)').join(', ');
        const values = tagIds.flatMap((tid) => [ideaId, tid]);
        await conn.execute(
          `INSERT INTO idea_tags (idea_id, tag_id) VALUES ${placeholders}`,
          values
        );
      }
      await conn.commit();
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  }
}
