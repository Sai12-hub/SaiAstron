/* ═══════════════════════════════════════════════════════════════
   CONNECTION POOL + QUERY HELPERS
   One pool for the whole process. Every repository goes through
   query/one/tx so parameter binding is never bypassed.
   ═══════════════════════════════════════════════════════════════ */

import pg from 'pg';
import { env } from '../config/env';

/* DATE (OID 1082) is returned as a 'YYYY-MM-DD' string rather than a JS Date.
   The whole frontend compares and prints these as strings (job.postedAt,
   application.appliedOn, activity.date) — converting them to Date objects
   would shift them across timezones and break the existing UI contracts. */
pg.types.setTypeParser(1082, (value: string) => value);

/* BIGINT (OID 20) is returned as a string by default, because int8 can exceed
   Number.MAX_SAFE_INTEGER. Every id and count in this schema is far below that
   limit, so parsing to a number keeps ids as numbers on both sides of the API. */
pg.types.setTypeParser(20, (value: string) => Number(value));

export const pool = new pg.Pool({
  connectionString: env.databaseUrl,
  max: 10,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 10_000,
});

pool.on('error', (error) => {
  console.error('[db] idle client error', error);
});

export async function query<T extends pg.QueryResultRow = pg.QueryResultRow>(
  text: string,
  params: unknown[] = [],
): Promise<T[]> {
  const result = await pool.query<T>(text, params);
  return result.rows;
}

/** Exactly one row, or null. Throws if the query returned more than one. */
export async function one<T extends pg.QueryResultRow = pg.QueryResultRow>(
  text: string,
  params: unknown[] = [],
): Promise<T | null> {
  const rows = await query<T>(text, params);
  if (rows.length > 1) throw new Error(`Expected at most one row, received ${rows.length}.`);
  return rows[0] ?? null;
}

/** Run several statements atomically. Rolls back on any throw. */
export async function tx<T>(work: (client: pg.PoolClient) => Promise<T>): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await work(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    try {
      await client.query('ROLLBACK');
    } catch {
      /* the connection is already broken — the original error matters more */
    }
    throw error;
  } finally {
    client.release();
  }
}

export async function closePool(): Promise<void> {
  await pool.end();
}
