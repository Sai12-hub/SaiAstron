/* ═══════════════════════════════════════════════════════════════
   SESSION IDENTITY CACHE
   The httpOnly session cookie is the ONLY credential — it is set,
   validated and cleared by the server and can never be forged here.
   This module keeps a read-only copy of the signed-in user's profile
   (id / username / email / role) so synchronous UI (the header chip,
   the admin gate) can render without awaiting a network call.

   The copy is written only from successful /api/auth/signin responses
   and discarded on sign-out. If it ever disagrees with the server, the
   server wins: every API call re-checks the real session, and a stale
   cache can at worst show a name it cannot act with.
   ═══════════════════════════════════════════════════════════════ */

import type { AuthUser } from '../types/api';

export type Portal = 'user' | 'admin';

const KEY: Record<Portal, string> = {
  user: 'astron-session-user',
  admin: 'astron-session-admin',
};

function read(portal: Portal): AuthUser | null {
  try {
    const raw = sessionStorage.getItem(KEY[portal]) ?? localStorage.getItem(KEY[portal]);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AuthUser>;
    /* Ignore values written by pre-database builds (they were { userId, role }). */
    if (typeof parsed.id !== 'number' || typeof parsed.email !== 'string') return null;
    return parsed as AuthUser;
  } catch {
    return null;
  }
}

/** Persist the profile returned by a successful sign-in. */
export function cacheAuthUser(portal: Portal, user: AuthUser, remember: boolean): void {
  try {
    const store = remember ? localStorage : sessionStorage;
    const other = remember ? sessionStorage : localStorage;
    store.setItem(KEY[portal], JSON.stringify(user));
    other.removeItem(KEY[portal]);
  } catch {
    /* Storage unavailable (private mode quota) — the header simply stays
       signed out visually while the cookie keeps working. */
  }
}

/** Drop the cached profile for one portal (both storages). */
export function clearAuthUser(portal: Portal): void {
  try {
    sessionStorage.removeItem(KEY[portal]);
    localStorage.removeItem(KEY[portal]);
  } catch {
    /* ignore */
  }
}

/** Signed-in candidate, or null. Synchronous — reads the cache only. */
export function currentUser(): AuthUser | null {
  return read('user');
}

/** Signed-in administrator, or null. Synchronous — reads the cache only. */
export function currentAdmin(): AuthUser | null {
  return read('admin');
}
