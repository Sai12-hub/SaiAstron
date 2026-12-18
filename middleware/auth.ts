/* ═══════════════════════════════════════════════════════════════
   AUTH MIDDLEWARE — the real security boundary.

   Before this, authorization was a sessionStorage flag that any user
   could flip in devtools. Now the role is resolved from the sessions
   table on every request, server-side, and the browser cannot forge it.
   ═══════════════════════════════════════════════════════════════ */

import type { NextFunction, Request, Response } from 'express';
import { ADMIN_COOKIE, USER_COOKIE, readBearer, readCookie } from '../utils/cookies';
import { forbidden, unauthorized } from '../utils/errors';
import { toAuthUser } from '../utils/mappers';
import type { AuthUser } from '../types';
import * as repo from '../repositories/auth.repository';

declare global {
  /* eslint-disable-next-line @typescript-eslint/no-namespace */
  namespace Express {
    interface Request {
      /** Present when a valid candidate-portal session was supplied. */
      user?: AuthUser;
      /** Present when a valid admin-portal session was supplied. */
      admin?: AuthUser;
    }
  }
}

/** Token from either the httpOnly cookie or an Authorization: Bearer header. */
function tokenFor(req: Request, cookieName: string): string | null {
  return readBearer(req) ?? readCookie(req, cookieName);
}

async function resolve(
  portal: 'user' | 'admin',
  token: string | null,
): Promise<AuthUser | null> {
  if (!token) return null;
  try {
    const session = await repo.findSessionUser(token, portal);
    if (!session) return null;
    if (session.status !== 'Active') return null;
    if (portal === 'admin' && session.role !== 'admin') return null;
    return toAuthUser(session);
  } catch {
    /* A database hiccup must not be reported as an authentication failure. */
    return null;
  }
}

/** Populates req.user / req.admin when a session exists. Never rejects. */
export async function attachSession(req: Request, _res: Response, next: NextFunction) {
  try {
    const user = await resolve('user', tokenFor(req, USER_COOKIE));
    if (user) req.user = user;

    const admin = await resolve('admin', tokenFor(req, ADMIN_COOKIE));
    if (admin) req.admin = admin;
  } finally {
    next();
  }
}

/** Any signed-in account (candidate or admin). */
export function requireAuth(req: Request, _res: Response, next: NextFunction) {
  if (!req.user && !req.admin) return next(unauthorized());
  return next();
}

/** Administrator only. Enforced here, independently of any UI state.
    No session at all → 401 (sign in first). Signed-in non-admin → 403. */
export function requireAdmin(req: Request, _res: Response, next: NextFunction) {
  if (req.admin) return next();
  if (req.user) {
    return next(forbidden('You do not have permission to do that. Sign in as an administrator.'));
  }
  return next(unauthorized('Sign in as an administrator to continue.'));
}

/** The acting identity, for audit rows. */
export function actorOf(req: Request): { actor: string; actorUserId: number | null } {
  if (req.admin) return { actor: req.admin.email, actorUserId: req.admin.id };
  if (req.user) return { actor: req.user.email, actorUserId: req.user.id };
  return { actor: 'guest', actorUserId: null };
}

export function sessionTokenOf(req: Request, portal: 'user' | 'admin'): string | null {
  return tokenFor(req, portal === 'admin' ? ADMIN_COOKIE : USER_COOKIE);
}
