/* ═══════════════════════════════════════════════════════════════
   AUDIT LOG REPOSITORY
   ═══════════════════════════════════════════════════════════════ */

import { query } from '../database/pool';

export async function listLog(limit = 8): Promise<Record<string, unknown>[]> {
  const safeLimit = Number.isFinite(limit) ? Math.min(Math.max(Math.trunc(limit), 1), 200) : 8;
  return query(
    'SELECT id, actor, action, created_at FROM audit_logs ORDER BY created_at DESC, id DESC LIMIT $1',
    [safeLimit],
  );
}

export async function countLog(): Promise<number> {
  const rows = await query<{ total: number }>('SELECT count(*)::int AS total FROM audit_logs');
  return Number(rows[0]?.total ?? 0);
}
