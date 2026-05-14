/**
 * Optional dev seed — inserts a handful of tags and one sample idea.
 * Usage: npx ts-node -r tsconfig-paths/register src/scripts/seed.ts
 */

import 'dotenv/config';
import { pool as getPool } from '@/lib/db';
import { TagRepository } from '@/repositories/tagRepository';

async function run(): Promise<void> {
  const pool = getPool();
  const tagRepo = new TagRepository(pool);

  const seedTags = [
    { name: 'AI', color: '#6366f1' },
    { name: 'SaaS', color: '#0ea5e9' },
    { name: 'Marketplace', color: '#f59e0b' },
    { name: 'HealthTech', color: '#10b981' },
    { name: 'FinTech', color: '#3b82f6' },
    { name: 'EdTech', color: '#8b5cf6' },
    { name: 'CleanTech', color: '#22c55e' },
    { name: 'B2B', color: '#64748b' },
    { name: 'B2C', color: '#ec4899' },
    { name: 'Bootstrapped', color: '#f97316' },
  ];

  for (const tag of seedTags) {
    const existing = await tagRepo.findByName(tag.name);
    if (!existing) {
      await tagRepo.create(tag);
      console.log(`Created tag: ${tag.name}`);
    } else {
      console.log(`Tag already exists: ${tag.name}`);
    }
  }

  console.log('Seed complete.');
  process.exit(0);
}

run().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
