/* ═══════════════════════════════════════════════════════════════
   SUBSCRIBERS REPOSITORY
   ═══════════════════════════════════════════════════════════════ */

import { one, query } from '../database/pool';

export async function listSubscribers(): Promise<Record<string, unknown>[]> {
  return query('SELECT id, email, subscribed_on FROM subscribers ORDER BY subscribed_on DESC, id DESC');
}

export async function findByEmail(email: string): Promise<Record<string, unknown> | null> {
  return one('SELECT id, email, subscribed_on FROM subscribers WHERE email = $1', [email]);
}

export async function insertSubscriber(email: string): Promise<Record<string, unknown>> {
  const row = await one<Record<string, unknown>>(
    'INSERT INTO subscribers (email) VALUES ($1) RETURNING id, email, subscribed_on',
    [email],
  );
  if (!row) throw new Error('Failed to add the subscriber.');
  return row;
}

export async function deleteSubscriber(id: number): Promise<boolean> {
  const rows = await query('DELETE FROM subscribers WHERE id = $1 RETURNING id', [id]);
  return rows.length > 0;
}
