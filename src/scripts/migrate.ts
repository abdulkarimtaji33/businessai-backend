/**
 * Migration runner.
 * Reads .sql files from the sql/ directory (relative to project root),
 * applies them in alphabetical order, and tracks applied migrations in
 * the _migrations table.
 *
 * Usage: npx ts-node -r tsconfig-paths/register src/scripts/migrate.ts
 */

import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import mysql from 'mysql2/promise';
import { config } from '@/config';

async function run(): Promise<void> {
  const pool = mysql.createPool({
    host: config.MYSQL_HOST,
    port: config.MYSQL_PORT,
    user: config.MYSQL_USER,
    password: config.MYSQL_PASSWORD,
    multipleStatements: true,
  });

  const conn = await pool.getConnection();

  try {
    // Create database if not exists
    await conn.query(
      `CREATE DATABASE IF NOT EXISTS \`${config.MYSQL_DATABASE}\`
       CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
    );
    await conn.query(`USE \`${config.MYSQL_DATABASE}\``);

    // Create migrations table
    await conn.query(`
      CREATE TABLE IF NOT EXISTS _migrations (
        id VARCHAR(64) PRIMARY KEY,
        applied_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB
    `);

    // SQL dir: standalone repo uses backend/sql; monorepo uses <root>/sql next to backend/
    const sqlDirCandidates = [
      path.resolve(__dirname, '../../sql'),
      path.resolve(__dirname, '../../../sql'),
    ];
    const sqlDir = sqlDirCandidates.find((p) => fs.existsSync(p));
    if (!sqlDir) {
      console.error(
        `SQL directory not found. Tried:\n${sqlDirCandidates.join('\n')}`
      );
      process.exit(1);
    }

    const files = fs
      .readdirSync(sqlDir)
      .filter((f) => f.endsWith('.sql'))
      .sort();

    for (const file of files) {
      const [alreadyApplied] = await conn.execute<mysql.RowDataPacket[]>(
        'SELECT id FROM _migrations WHERE id = ?',
        [file]
      );

      if ((alreadyApplied as mysql.RowDataPacket[]).length > 0) {
        console.log(`  skip  ${file} (already applied)`);
        continue;
      }

      const sqlContent = fs.readFileSync(path.join(sqlDir, file), 'utf8');
      console.log(`  apply ${file}`);
      await conn.query(sqlContent);
      await conn.execute('INSERT INTO _migrations (id) VALUES (?)', [file]);
      console.log(`  done  ${file}`);
    }

    console.log('Migrations complete.');
  } finally {
    conn.release();
    await pool.end();
  }
}

run().catch((err) => {
  console.error('Migration failed:', err);
  process.exit(1);
});
