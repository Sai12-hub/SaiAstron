/* ═══════════════════════════════════════════════════════════════
   LOG SERVICE
   Backs the recent-activity feed on /admin. Because it reads a real table,
   the history is now complete and survives a refresh — the previous
   implementation kept 100 entries in memory and lost them on reload.
   ═══════════════════════════════════════════════════════════════ */

import { toLogEntry } from '../utils/mappers';
import type { LogEntry } from '../types';
import * as repo from '../repositories/log.repository';

export async function list(limit?: number): Promise<LogEntry[]> {
  const rows = await repo.listLog(limit);
  return rows.map(toLogEntry);
}

export async function total(): Promise<number> {
  return repo.countLog();
}
