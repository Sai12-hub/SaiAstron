/* ═══════════════════════════════════════════════════════════════
   AUTH REPOSITORY — the only place that touches users/sessions.
   ═══════════════════════════════════════════════════════════════ */

import type { PoolClient } from 'pg';
import { one, query } from '../database/pool';
import type { UserRow } from '../utils/mappers';

type Executor = PoolClient | null;

const USER_COLUMNS = `
  id, first_name, middle_name, last_name, username, email, role, status, joined_on
`;

/* ── Users ── */

export type UserWithSecret = UserRow & { password_hash: string };

export async function findUserByEmail(
  email: string,
  options: { role?: 'user' | 'admin' } = {},
): Promise<UserWithSecret | null> {
  const params: unknown[] = [email];
  let roleClause = '';
  if (options.role) {
    params.push(options.role);
    roleClause = 'AND role = $2';
  }
  return one<UserWithSecret>(
    `SELECT ${USER_COLUMNS}, password_hash FROM users WHERE email = $1 ${roleClause}`,
    params,
  );
}

export async function findUserById(id: number, client: Executor = null): Promise<UserRow | null> {
  const text = `SELECT ${USER_COLUMNS} FROM users WHERE id = $1`;
  if (client) {
    const result = await client.query<UserRow>(text, [id]);
    return result.rows[0] ?? null;
  }
  return one<UserRow>(text, [id]);
}

export async function emailExists(email: string, client: Executor = null): Promise<boolean> {
  const text = 'SELECT 1 FROM users WHERE email = $1';
  if (client) {
    const result = await client.query(text, [email]);
    return result.rowCount !== null && result.rowCount > 0;
  }
  const rows = await query(text, [email]);
  return rows.length > 0;
}

export type NewUser = {
  firstName: string;
  middleName: string | null;
  lastName: string;
  username: string;
  email: string;
  passwordHash: string;
  role: 'user' | 'admin';
};

export async function insertUser(input: NewUser, client: Executor = null): Promise<UserRow> {
  const text = `
    INSERT INTO users (first_name, middle_name, last_name, username, email, password_hash, role)
    VALUES ($1, $2, $3, $4, $5, $6, $7)
    RETURNING ${USER_COLUMNS}
  `;
  const params = [
    input.firstName, input.middleName, input.lastName, input.username,
    input.email, input.passwordHash, input.role,
  ];
  if (client) {
    const result = await client.query<UserRow>(text, params);
    return result.rows[0]!;
  }
  const row = await one<UserRow>(text, params);
  if (!row) throw new Error('Failed to create the account.');
  return row;
}

export async function updateUserPassword(userId: number, passwordHash: string): Promise<void> {
  await query('UPDATE users SET password_hash = $2, updated_at = now() WHERE id = $1', [
    userId,
    passwordHash,
  ]);
}

export async function updateUser(
  userId: number,
  input: { username: string; role: 'user' | 'admin'; status: 'Active' | 'Suspended' },
): Promise<UserRow | null> {
  return one<UserRow>(
    `UPDATE users
        SET username = $2, role = $3, status = $4, updated_at = now()
      WHERE id = $1
      RETURNING ${USER_COLUMNS}`,
    [userId, input.username, input.role, input.status],
  );
}

export async function deleteUser(userId: number): Promise<boolean> {
  const rows = await query('DELETE FROM users WHERE id = $1 RETURNING id', [userId]);
  return rows.length > 0;
}

export async function countAdmins(
  options: { activeOnly?: boolean } = {},
  client: Executor = null,
): Promise<number> {
  const text = options.activeOnly
    ? "SELECT count(*)::int AS total FROM users WHERE role = 'admin' AND status = 'Active'"
    : "SELECT count(*)::int AS total FROM users WHERE role = 'admin'";
  if (client) {
    const result = await client.query<{ total: number }>(text);
    return Number(result.rows[0]?.total ?? 0);
  }
  const row = await one<{ total: number }>(text);
  return Number(row?.total ?? 0);
}

export async function listUsers(): Promise<UserRow[]> {
  return query<UserRow>(`SELECT ${USER_COLUMNS} FROM users ORDER BY joined_on DESC, id DESC`);
}

/* ── Sessions ── */

export type SessionRow = UserRow & {
  portal: 'user' | 'admin';
  expires_at: Date;
  session_id: string;
};

export async function insertSession(
  userId: number,
  portal: 'user' | 'admin',
  ttlDays: number,
): Promise<string> {
  const row = await one<{ id: string }>(
    `INSERT INTO sessions (user_id, portal, expires_at)
     VALUES ($1, $2, now() + ($3 || ' days')::interval)
     RETURNING id`,
    [userId, portal, ttlDays],
  );
  if (!row) throw new Error('Failed to create a session.');
  return row.id;
}

/** Resolve a token to the signed-in user. Expired sessions resolve to null. */
export async function findSessionUser(
  token: string,
  portal: 'user' | 'admin',
): Promise<SessionRow | null> {
  return one<SessionRow>(
    `SELECT s.id AS session_id, s.portal, s.expires_at, ${USER_COLUMNS.split(',').map((c) => `u.${c.trim()}`).join(', ')}
       FROM sessions s
       JOIN users  u ON u.id = s.user_id
      WHERE s.id = $1
        AND s.portal = $2
        AND s.expires_at > now()`,
    [token, portal],
  );
}

export async function touchSession(token: string): Promise<void> {
  await query('UPDATE sessions SET last_seen_at = now() WHERE id = $1', [token]);
}

export async function deleteSession(token: string): Promise<void> {
  await query('DELETE FROM sessions WHERE id = $1', [token]);
}

/** Used after a password change so old tokens stop working. */
export async function deleteSessionsForUser(userId: number, portal?: 'user' | 'admin'): Promise<void> {
  if (portal) {
    await query('DELETE FROM sessions WHERE user_id = $1 AND portal = $2', [userId, portal]);
    return;
  }
  await query('DELETE FROM sessions WHERE user_id = $1', [userId]);
}

export async function purgeExpiredSessions(): Promise<number> {
  const rows = await query('DELETE FROM sessions WHERE expires_at <= now() RETURNING id');
  return rows.length;
}
