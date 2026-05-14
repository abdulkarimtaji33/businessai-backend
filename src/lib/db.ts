import mysql from 'mysql2/promise';
import type { Pool, RowDataPacket } from 'mysql2/promise';
import { config } from '@/config';

// ---------------------------------------------------------------------------
// Lazy pool — created on first use so config is fully loaded before connecting.
// ---------------------------------------------------------------------------

let _pool: Pool | null = null;

function getPool(): Pool {
  if (!_pool) {
    _pool = mysql.createPool({
      host: config.MYSQL_HOST,
      port: config.MYSQL_PORT,
      user: config.MYSQL_USER,
      password: config.MYSQL_PASSWORD,
      database: config.MYSQL_DATABASE,
      connectionLimit: config.MYSQL_POOL_LIMIT,
      waitForConnections: true,
      queueLimit: 0,
      // Always store dates as JS Date objects, UTC timezone
      timezone: '+00:00',
      dateStrings: false,
      // Avoid "connection lost" errors on idle connections
      enableKeepAlive: true,
      keepAliveInitialDelay: 10000,
    });
  }
  return _pool;
}

/**
 * Execute a parameterised SQL statement and return typed rows.
 *
 * At the mysql2 RowDataPacket boundary we cast to `unknown` first then to T
 * to avoid `any` pollution in calling code.
 */
export async function query<T>(sql: string, params?: unknown[]): Promise<T[]> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- mysql2 requires any[] for params
  const [rows] = await getPool().execute<RowDataPacket[]>(sql, params as any[]);
  return rows as unknown as T[];
}

/**
 * Execute a statement that returns an OkPacket (INSERT / UPDATE / DELETE).
 * Returns the result object directly so callers can inspect affectedRows etc.
 */
export async function execute(
  sql: string,
  params?: unknown[]
): Promise<mysql.ResultSetHeader> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- mysql2 requires any[] for params
  const [result] = await getPool().execute<mysql.ResultSetHeader>(sql, params as any[]);
  return result;
}

/**
 * Gracefully drain and close the connection pool.
 * Call this during process shutdown.
 */
export async function closePool(): Promise<void> {
  if (_pool) {
    await _pool.end();
    _pool = null;
  }
}

/** Expose the pool for advanced use (transactions etc.). */
export { getPool as pool };
