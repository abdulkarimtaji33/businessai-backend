import type { Pool } from 'mysql2/promise';
import type { RowDataPacket } from 'mysql2';
import { GenerationLogRepository } from '@/repositories/generationLogRepository';
import { config } from '@/config';

interface IndustryCount {
  industry: string;
  count: number;
}

export class StatsService {
  private readonly logRepo: GenerationLogRepository;

  constructor(private readonly pool: Pool) {
    this.logRepo = new GenerationLogRepository(pool);
  }

  async getStats(): Promise<{
    totalIdeas: number;
    ideasToday: number;
    dailySpendUsd: number;
    budgetUsd: number;
    topIndustries: IndustryCount[];
    avgFeasibilityScore: number | null;
    spendLast7Days: Array<{ date: string; spend: number }>;
  }> {
    const todayMidnight = new Date();
    todayMidnight.setHours(0, 0, 0, 0);

    const [totalRows] = await this.pool.execute<RowDataPacket[]>(
      "SELECT COUNT(*) AS cnt FROM ideas WHERE status = 'complete'"
    );
    const totalIdeas = (totalRows as unknown as Array<{ cnt: number }>)[0]?.cnt ?? 0;

    const [todayRows] = await this.pool.execute<RowDataPacket[]>(
      "SELECT COUNT(*) AS cnt FROM ideas WHERE status = 'complete' AND created_at >= ?",
      [todayMidnight]
    );
    const ideasToday = (todayRows as unknown as Array<{ cnt: number }>)[0]?.cnt ?? 0;

    const dailySpendUsd = await this.logRepo.dailySpend(todayMidnight);

    const [industryRows] = await this.pool.execute<RowDataPacket[]>(
      `SELECT industry, COUNT(*) AS cnt
       FROM ideas
       WHERE industry IS NOT NULL AND status = 'complete'
       GROUP BY industry
       ORDER BY cnt DESC
       LIMIT 10`
    );
    const topIndustries: IndustryCount[] = (
      industryRows as unknown as Array<{ industry: string; cnt: number }>
    ).map((r) => ({ industry: r.industry, count: r.cnt }));

    const [feasRows] = await this.pool.execute<RowDataPacket[]>(
      "SELECT AVG(feasibility_score) AS avg_score FROM ideas WHERE feasibility_score IS NOT NULL AND status = 'complete'"
    );
    const avgFeasibilityScore =
      (feasRows as unknown as Array<{ avg_score: number | null }>)[0]?.avg_score ?? null;

    // Last 7 days spend
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const [spendRows] = await this.pool.execute<RowDataPacket[]>(
      `SELECT DATE(created_at) AS date, COALESCE(SUM(cost_usd), 0) AS spend
       FROM generation_log
       WHERE created_at >= ?
       GROUP BY DATE(created_at)
       ORDER BY date ASC`,
      [sevenDaysAgo]
    );
    const spendLast7Days = (
      spendRows as unknown as Array<{ date: string; spend: number }>
    ).map((r) => ({ date: r.date, spend: Number(r.spend) }));

    return {
      totalIdeas,
      ideasToday,
      dailySpendUsd,
      budgetUsd: config.DAILY_OPENAI_BUDGET_USD,
      topIndustries,
      avgFeasibilityScore,
      spendLast7Days,
    };
  }
}
