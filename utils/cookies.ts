/* ═══════════════════════════════════════════════════════════════
   COOKIE HELPERS
   Session tokens are delivered as httpOnly cookies so page scripts
   cannot read them. Hand-rolled rather than pulling in cookie-parser:
   the format is a plain `name=value; name2=value2` header.
   ═══════════════════════════════════════════════════════════════ */

import type { Request, Response } from 'express';
import { env } from '../config/env';

/** Portal-specific cookie names — the app has two independent sessions. */
export const USER_COOKIE = 'astron_session';
export const ADMIN_COOKIE = 'astron_admin_session';

export function readCookie(req: Request, name: string): string | null {
  const header = req.headers.cookie;
  if (!header) return null;
  for (const part of header.split(';')) {
    const index = part.indexOf('=');
    if (index === -1) continue;
    if (part.slice(0, index).trim() === name) {
      return decodeURIComponent(part.slice(index + 1).trim());
    }
  }
  return null;
}

/** The bearer token, if a client prefers the Authorization header. */
export function readBearer(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) return null;
  const token = header.slice(7).trim();
  return token || null;
}

type CookieOptions = { maxAgeSeconds: number };

export function setSessionCookie(res: Response, name: string, token: string, options: CookieOptions) {
  const parts = [
    `${name}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    env.cookieCrossSite ? 'SameSite=None' : 'SameSite=Lax',
    `Max-Age=${Math.max(0, Math.floor(options.maxAgeSeconds))}`,
  ];
  if (env.isProduction || env.cookieCrossSite) parts.push('Secure');
  appendCookie(res, parts.join('; '));
}

export function clearSessionCookie(res: Response, name: string) {
  setSessionCookie(res, name, '', { maxAgeSeconds: 0 });
}

function appendCookie(res: Response, cookie: string) {
  const existing = res.getHeader('Set-Cookie');
  if (!existing) res.setHeader('Set-Cookie', cookie);
  else if (Array.isArray(existing)) res.setHeader('Set-Cookie', [...existing, cookie]);
  else res.setHeader('Set-Cookie', [String(existing), cookie]);
}
