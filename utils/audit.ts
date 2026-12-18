/* ═══════════════════════════════════════════════════════════════
   AUDIT LOG
   One call records one action. Accepts an optional transaction client
   so an audit row commits or rolls back together with the change it
   describes — the log can never claim something that did not happen.
   ═══════════════════════════════════════════════════════════════ */

import type { PoolClient } from 'pg';
import { query } from '../database/pool';

type Executor = PoolClient | null;

type AuditInput = {
  actor: string;
  actorUserId?: number | null;
  action: string;
  entityType?: string;
  entityId?: string | number | null;
};

export async function recordAudit(input: AuditInput, client: Executor = null): Promise<void> {
  const text = `
    INSERT INTO audit_logs (actor, actor_user_id, action, entity_type, entity_id)
    VALUES ($1, $2, $3, $4, $5)
  `;
  const params = [
    input.actor.slice(0, 200),
    input.actorUserId ?? null,
    input.action.slice(0, 500),
    input.entityType ?? null,
    input.entityId === null || input.entityId === undefined ? null : String(input.entityId),
  ];

  /* A logging failure must never fail the user's action, but inside a
     transaction it must, or the caller would commit a change with no trace. */
  if (client) {
    await client.query(text, params);
    return;
  }
  try {
    await query(text, params);
  } catch (error) {
    console.error('[audit] failed to record', input.action, error);
  }
}
