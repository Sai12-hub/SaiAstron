/* ═══════════════════════════════════════════════════════════════
   ENSURE ADMIN  —  node scripts/ensure-admin.mjs

   Creates or repairs the admin account in the `users` table (the
   only table the app reads for sign-in) with a known bcrypt password.

   Usage:
     node scripts/ensure-admin.mjs
     node scripts/ensure-admin.mjs <email> <password> <firstName> <lastName>

   Defaults to the Astron admin account. Idempotent: upserts by email.
   ═══════════════════════════════════════════════════════════════ */

import { existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';
import pg from 'pg';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const envFile = join(root, '.env');
if (existsSync(envFile)) process.loadEnvFile(envFile);

const [email = 'suneetha.gunishetty@astron.com',
       password = 'Suneetha&Astron@4046',
       firstName = 'Suneetha',
       lastName = 'Gunishetty'] = process.argv.slice(2);

if (!process.env.DATABASE_URL) {
  console.error('DATABASE_URL is missing from .env — cannot connect.');
  process.exit(1);
}

const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();

const hash = await bcrypt.hash(password, 10);

const { rows } = await client.query(
  `INSERT INTO users (first_name, middle_name, last_name, username, email, password_hash, role, status)
   VALUES ($1, NULL, $2, $3, $4, $5, 'admin', 'Active')
   ON CONFLICT (email) DO UPDATE
     SET password_hash = EXCLUDED.password_hash,
         role          = 'admin',
         status        = 'Active'
   RETURNING id, first_name, last_name, email, role, status`,
  [firstName, lastName, `${firstName} ${lastName}`, email, hash],
);
console.log('users table upserted:', rows[0]);

const check = await client.query(
  `SELECT role, status, (password_hash = $2) AS hash_matches FROM users WHERE email = $1`,
  [email, hash],
);
console.log('verify row:', check.rows[0]);

/* The legacy quoted "User" table is a leftover from an older Prisma-era
   schema. The app never reads it — sign-in uses `users` only — so we
   report on it but never require it. */
try {
  const legacy = await client.query('SELECT count(*)::int AS n FROM "User"');
  console.log(`legacy "User" table: ${legacy.rows[0].n} row(s) — informational only, the app never reads it`);
} catch {
  console.log('legacy "User" table: not present in this database — the app never reads it (login uses "users" only)');
}

await client.end();
