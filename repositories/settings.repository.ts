/* ═══════════════════════════════════════════════════════════════
   SETTINGS REPOSITORY
   One row per settings group; the value column is jsonb.
   ═══════════════════════════════════════════════════════════════ */

import type { PoolClient } from 'pg';
import { query } from '../database/pool';

type Executor = PoolClient | null;

/** Every group as `{ key: value }`. */
export async function readAll(): Promise<Record<string, unknown>> {
  const rows = await query<{ key: string; value: unknown }>(
    'SELECT key, value FROM site_settings',
  );
  const result: Record<string, unknown> = {};
  for (const row of rows) result[row.key] = row.value;
  return result;
}

export async function upsert(
  key: string,
  value: unknown,
  updatedBy: number | null,
  client: Executor = null,
): Promise<void> {
  const text = `
    INSERT INTO site_settings (key, value, updated_by, updated_at)
    VALUES ($1, $2::jsonb, $3, now())
    ON CONFLICT (key) DO UPDATE
      SET value = EXCLUDED.value, updated_by = EXCLUDED.updated_by, updated_at = now()
  `;
  const params = [key, JSON.stringify(value), updatedBy];
  if (client) {
    await client.query(text, params);
    return;
  }
  await query(text, params);
}
