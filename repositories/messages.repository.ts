/* ═══════════════════════════════════════════════════════════════
   MESSAGES REPOSITORY
   ═══════════════════════════════════════════════════════════════ */

import type { PoolClient } from 'pg';
import { one, query } from '../database/pool';

type Executor = PoolClient | null;

const COLUMNS = `
  id, name, email, phone, company, subject, message, topic, source, status,
  reply, replied_on, received_on
`;

export type MessageRecord = Record<string, unknown>;

export async function listMessages(): Promise<MessageRecord[]> {
  return query<MessageRecord>(
    `SELECT ${COLUMNS} FROM contact_messages ORDER BY received_on DESC, id DESC`,
  );
}

export async function findMessageById(
  id: number,
  client: Executor = null,
): Promise<MessageRecord | null> {
  const text = `SELECT ${COLUMNS} FROM contact_messages WHERE id = $1`;
  if (client) {
    const result = await client.query<MessageRecord>(text, [id]);
    return result.rows[0] ?? null;
  }
  return one<MessageRecord>(text, [id]);
}

export async function insertMessage(input: Record<string, unknown>): Promise<MessageRecord> {
  const row = await one<MessageRecord>(
    `INSERT INTO contact_messages (name, email, phone, company, subject, message, topic, source)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
     RETURNING ${COLUMNS}`,
    [
      input.name, input.email, input.phone ?? '', input.company ?? null,
      input.subject, input.message, input.topic ?? null, input.source,
    ],
  );
  if (!row) throw new Error('Failed to store the message.');
  return row;
}

export async function markRead(id: number): Promise<MessageRecord | null> {
  return one<MessageRecord>(
    `UPDATE contact_messages SET status = 'Read', updated_at = now()
      WHERE id = $1 RETURNING ${COLUMNS}`,
    [id],
  );
}

export async function saveReply(id: number, reply: string): Promise<MessageRecord | null> {
  return one<MessageRecord>(
    `UPDATE contact_messages
        SET reply = $2, replied_on = CURRENT_DATE, status = 'Read', updated_at = now()
      WHERE id = $1
      RETURNING ${COLUMNS}`,
    [id, reply],
  );
}

export async function deleteMessage(id: number): Promise<boolean> {
  const rows = await query('DELETE FROM contact_messages WHERE id = $1 RETURNING id', [id]);
  return rows.length > 0;
}

export async function countUnread(): Promise<number> {
  const row = await one<{ total: number }>(
    "SELECT count(*)::int AS total FROM contact_messages WHERE status = 'Unread'",
  );
  return Number(row?.total ?? 0);
}
