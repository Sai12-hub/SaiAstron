/* ═══════════════════════════════════════════════════════════════
   MIGRATION RUNNER  —  npm run db:migrate  |  npm run db:reset

   Applies every .sql file in server/db/migrations in filename order.
   Each migration runs inside its own transaction and is recorded in
   schema_migrations, so an already-applied file is skipped and a
   failed migration leaves nothing half-applied.

   The schema is NEVER created by the server at boot — only here.
   ═══════════════════════════════════════════════════════════════ */

import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { closePool, pool } from './pool';

const here = dirname(fileURLToPath(import.meta.url));
const migrationsDir = join(here, 'migrations');

const shouldDrop = process.argv.includes('--drop');

async function ensureMigrationsTable(): Promise<void> {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version    text        PRIMARY KEY,
      applied_at timestamptz NOT NULL DEFAULT now()
    )
  `);
}

async function resetSchema(): Promise<void> {
  console.log('!! --drop: removing every object in schema "public"');
  await pool.query('DROP SCHEMA IF EXISTS public CASCADE');
  await pool.query('CREATE SCHEMA public');
  await pool.query('GRANT ALL ON SCHEMA public TO public');
}

async function main(): Promise<void> {
  if (shouldDrop) await resetSchema();
  await ensureMigrationsTable();

  const files = readdirSync(migrationsDir)
    .filter((name) => name.endsWith('.sql'))
    .sort();

  if (files.length === 0) {
    console.log('No migration files found.');
    return;
  }

  const applied = new Set(
    (await pool.query<{ version: string }>('SELECT version FROM schema_migrations')).rows.map(
      (row) => row.version,
    ),
  );

  let ran = 0;
  for (const file of files) {
    if (applied.has(file)) {
      console.log(`   skip  ${file}`);
      continue;
    }

    const sql = readFileSync(join(migrationsDir, file), 'utf8');
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query(sql);
      await client.query('INSERT INTO schema_migrations (version) VALUES ($1)', [file]);
      await client.query('COMMIT');
      ran += 1;
      console.log(` applied  ${file}`);
    } catch (error) {
      await client.query('ROLLBACK').catch(() => undefined);
      console.error(`\nFailed to apply ${file}:\n`);
      console.error(error instanceof Error ? error.message : error);
      throw error;
    } finally {
      client.release();
    }
  }

  console.log(ran === 0 ? '\nAlready up to date.' : `\nApplied ${ran} migration(s).`);
}

try {
  await main();
} catch {
  process.exitCode = 1;
} finally {
  await closePool();
}
