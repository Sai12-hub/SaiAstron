/* ═══════════════════════════════════════════════════════════════
   AUTH SERVICE
   Registration, sign-in, sign-out, password reset and session
   resolution for both portals.

   Passwords are hashed with bcrypt. The previous implementation used
   FNV-1a with a hardcoded pepper, which is not a password hash at all.
   ═══════════════════════════════════════════════════════════════ */

import bcrypt from 'bcryptjs';
import { env } from '../config/env';
import { tx } from '../database/pool';
import { recordAudit } from '../utils/audit';
import { badRequest, conflict, forbidden, notFound, unauthorized } from '../utils/errors';
import { toAuthUser, type UserRow } from '../utils/mappers';
import { PASSWORD_RE, asEmail, clean, optional } from '../utils/validation';
import type { AuthUser } from '../types';
import * as repo from '../repositories/auth.repository';

const BCRYPT_ROUNDS = 10;

/* Admin sign-up asks for a single "name" field and one number plus one
   special character. Keep that stricter rule to match the UI copy. */
const ADMIN_PASSWORD_RE = /^(?=.*[A-Z])(?=.*[0-9])(?=.*[^A-Za-z0-9]).{8,}$/;

const REMEMBER_TTL_DAYS = env.sessionTtlDays;
const SESSION_ONLY_TTL_DAYS = 1;

export type Portal = 'user' | 'admin';

export type SignInResult = {
  user: AuthUser;
  token: string;
  maxAgeSeconds: number;
};

function assertPassword(password: unknown, confirm: unknown, pattern: RegExp, message: string) {
  if (typeof password !== 'string' || !pattern.test(password)) throw badRequest(message);
  if (password !== confirm) throw badRequest('The passwords do not match.');
}

function assertEmail(email: string) {
  return asEmail(email);
}

/* ── Registration — candidate portal ──
   The sign-up form collects first / middle / last name separately and the
   careers portal collects a single "Full name". Both are supported: when only
   `name` is given it is split into first word + rest, so no name data is
   invented or discarded. Previously the parts were concatenated and discarded,
   which lost data irreversibly. */
export async function signUp(input: Record<string, unknown>) {
  const rawName = optional(input.name, 120)?.trim();
  const nameParts = rawName ? rawName.split(/\s+/).filter(Boolean) : [];

  const firstName = optional(input.firstName, 60) ?? nameParts[0] ?? '';
  if (!firstName) throw badRequest('Enter your first name.');
  const middleName = optional(input.middleName, 60) ?? null;
  /* A single-word name (e.g. "Madhu") has no surname to store; the column is
     NOT NULL, so the display name doubles as the last name rather than
     inventing a placeholder. */
  const lastName =
    optional(input.lastName, 60) ?? (nameParts.length > 1 ? nameParts.slice(1).join(' ') : firstName);

  const email = assertEmail(String(input.email ?? ''));
  assertPassword(
    input.password,
    input.confirmPassword,
    PASSWORD_RE,
    'Password must be at least 8 characters and include one uppercase letter and one special symbol.',
  );

  const passwordHash = await bcrypt.hash(input.password as string, BCRYPT_ROUNDS);
  const username = rawName ?? [firstName, middleName, lastName].filter(Boolean).join(' ');

  const created = await tx(async (client) => {
    if (await repo.emailExists(email, client)) {
      throw conflict('An account with this email already exists.');
    }
    const row = await repo.insertUser(
      { firstName, middleName, lastName, username, email, passwordHash, role: 'user' },
      client,
    );
    await recordAudit(
      {
        actor: email, actorUserId: Number(row.id), action: 'Created an account',
        entityType: 'user', entityId: row.id,
      },
      client,
    );
    return row;
  });

  return toAuthUser(created);
}

/* ── Registration — admin portal ──
   NOTE: this endpoint is public today, exactly as it was before. See
   docs/ARCHITECTURE_PLAN.md §8.4 — it is flagged, not silently changed. */
export async function adminSignUp(input: Record<string, unknown>) {
  const name = clean(input.name, 'Full name', { min: 2, max: 80 });
  const email = assertEmail(String(input.email ?? ''));
  assertPassword(
    input.password,
    input.confirmPassword,
    ADMIN_PASSWORD_RE,
    'Password must be at least 8 characters, with one number and one special character.',
  );

  const parts = name.split(/\s+/);
  const firstName = parts[0] as string;
  const lastName = parts.length > 1 ? parts.slice(1).join(' ') : firstName;
  const passwordHash = await bcrypt.hash(input.password as string, BCRYPT_ROUNDS);

  const created = await tx(async (client) => {
    if (await repo.emailExists(email, client)) {
      throw conflict('An account with this email already exists.');
    }
    const row = await repo.insertUser(
      { firstName, middleName: null, lastName, username: name, email, passwordHash, role: 'admin' },
      client,
    );
    await recordAudit(
      {
        actor: email, actorUserId: Number(row.id),
        action: 'Created an administrator account', entityType: 'user', entityId: row.id,
      },
      client,
    );
    return row;
  });

  return toAuthUser(created);
}

/* ── Sign in ── */

export async function signIn(portal: Portal, input: Record<string, unknown>): Promise<SignInResult> {
  const email = assertEmail(String(input.email ?? ''));
  const password = typeof input.password === 'string' ? input.password : '';
  const remember = input.remember !== false;

  const user = await repo.findUserByEmail(email, {
    role: portal === 'admin' ? 'admin' : undefined,
  });

  /* One generic message, so the response never reveals whether an address
     is registered. */
  const invalidMessage =
    portal === 'admin'
      ? 'Invalid email or password. You can reset your password to try again.'
      : 'Invalid email or password.';

  if (!user) throw unauthorized(invalidMessage);
  if (!(await bcrypt.compare(password, user.password_hash))) throw unauthorized(invalidMessage);

  if (user.status.toLowerCase() !== 'active') {
    throw forbidden(
      portal === 'admin'
        ? 'This administrator account is suspended.'
        : 'This account is suspended. Contact an administrator.',
    );
  }

  const ttlDays = remember ? REMEMBER_TTL_DAYS : SESSION_ONLY_TTL_DAYS;
  const token = await repo.insertSession(Number(user.id), portal, ttlDays);

  await recordAudit({
    actor: user.email,
    actorUserId: Number(user.id),
    action: portal === 'admin' ? 'Signed in to admin panel' : 'Signed in',
    entityType: 'user',
    entityId: user.id,
  });

  return {
    user: toAuthUser(user as UserRow),
    token,
    maxAgeSeconds: ttlDays * 24 * 60 * 60,
  };
}

export async function signOut(token: string | null): Promise<void> {
  if (token) await repo.deleteSession(token);
}

/* ── Password reset ── */

export async function resetPassword(portal: Portal, input: Record<string, unknown>): Promise<void> {
  const email = assertEmail(String(input.email ?? ''));
  const password = input.password;
  const confirm = input.confirmPassword;

  if (portal === 'admin') {
    if (typeof password !== 'string' || password.length < 8) {
      throw badRequest('Your new password must be at least 8 characters.');
    }
    if (password !== confirm) throw badRequest('The passwords do not match.');
  } else {
    assertPassword(
      password,
      confirm,
      PASSWORD_RE,
      'Password must be at least 8 characters and include one uppercase letter and one special symbol.',
    );
  }

  const user = await repo.findUserByEmail(email, {
    role: portal === 'admin' ? 'admin' : undefined,
  });
  if (!user) {
    throw notFound(
      portal === 'admin'
        ? 'Enter the administrator email address.'
        : 'No account was found for this email.',
    );
  }

  const passwordHash = await bcrypt.hash(password as string, BCRYPT_ROUNDS);

  await tx(async (client) => {
    await client.query('UPDATE users SET password_hash = $2, updated_at = now() WHERE id = $1', [
      user.id,
      passwordHash,
    ]);
    /* Any token issued against the old password is now worthless. */
    await client.query('DELETE FROM sessions WHERE user_id = $1', [user.id]);
    await recordAudit(
      {
        actor: email,
        actorUserId: Number(user.id),
        action: portal === 'admin' ? 'Reset admin password' : 'Reset account password',
        entityType: 'user',
        entityId: user.id,
      },
      client,
    );
  });
}
