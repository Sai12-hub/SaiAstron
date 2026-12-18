/* ═══════════════════════════════════════════════════════════════
   ENVIRONMENT
   Single place where configuration is read. Node loads .env
   natively (process.loadEnvFile), so there is no dotenv dependency.

   Nothing here is ever hardcoded: every secret comes from .env,
   which is gitignored.
   ═══════════════════════════════════════════════════════════════ */

import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

const envFile = resolve(process.cwd(), '.env');
if (existsSync(envFile)) process.loadEnvFile(envFile);

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `Missing required environment variable "${name}".\n` +
        'Copy .env.example to .env and fill it in (see README.md).',
    );
  }
  return value;
}

function optionalNumber(name: string, fallback: number): number {
  const raw = process.env[name];
  if (!raw) return fallback;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed)) throw new Error(`Environment variable "${name}" must be a number.`);
  /* An inherited PORT=0 (from a parent shell) must not make Express listen
     on a random OS port — treat non-positive values as unset. */
  if (parsed <= 0) return fallback;
  return parsed;
}

/** CORS_ORIGIN="https://a.com,https://b.com" → list; unset → reflect any origin. */
function corsOrigins(): string[] | true {
  const list = (process.env.CORS_ORIGIN ?? '').split(',').map((o) => o.trim()).filter(Boolean);
  return list.length ? list : true;
}

export const env = {
  databaseUrl: required('DATABASE_URL'),
  port: optionalNumber('PORT', 4000),
  sessionTtlDays: optionalNumber('SESSION_TTL_DAYS', 30),
  isProduction: process.env.NODE_ENV === 'production',
  corsOrigin: corsOrigins(),
  /* Set COOKIE_CROSS_SITE=true only when the frontend and API are served from
     different sites in production: cookies then need SameSite=None; Secure. */
  cookieCrossSite: process.env.COOKIE_CROSS_SITE === 'true',
  linkedIn: {
    clientId: process.env.LINKEDIN_CLIENT_ID ?? '',
    /* Server-only. This must never reach the browser bundle. */
    clientSecret: process.env.LINKEDIN_CLIENT_SECRET ?? '',
    redirectUri: process.env.LINKEDIN_REDIRECT_URI ?? 'http://localhost:5173/',
  },
} as const;
