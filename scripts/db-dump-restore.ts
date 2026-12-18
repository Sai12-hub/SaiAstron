/* ═══════════════════════════════════════════════════════════════
   DATABASE BACKUP / RESTORE  —  npm run db:dump  |  npm run db:restore

   Portable, dependency-free replacement for pg_dump (the embedded
   cluster does not ship one). Writes/reads backup/astron-dev-data.sql:
   plain INSERT statements that restore on any PostgreSQL 14+ via the
   pg driver already in node_modules.

   Handles every column type in this schema:
     • text[] / jsonb  → rendered as quoted SQL literals
     • timestamptz/date → rendered from the wire format as-is
     • NULL / booleans / numbers / bigints → correct literal forms
   Identity columns and the application_reference_seq sequence are
   realigned after loading so new inserts keep generating ASTRON-APP-….

   The dump is plain text: diffable, e-mailable and small for this
   dataset. It contains user data (emails, password hashes) — never
   commit it or attach it to a public issue.
   ═══════════════════════════════════════════════════════════════ */

import { mkdirSync, writeFileSync, existsSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { closePool, pool } from '../database/pool';

const here = dirname(fileURLToPath(import.meta.url));
const backupDir = resolve(here, '..', 'backup');
const dumpFile = join(backupDir, 'astron-dev-data.sql');

/* Insert order matters: FK targets first, then dependents. */
const TABLES = [
  'users',
  'sessions',
  'jobs',
  'applications',
  'application_status_history',
  'contact_messages',
  'activity_categories',
  'activities',
  'subscribers',
  'site_settings',
  'audit_logs',
] as const;

function literal(value: unknown): string {
  if (value === null || value === undefined) return 'NULL';
  if (typeof value === 'number') return Number.isFinite(value) ? String(value) : 'NULL';
  if (typeof value === 'bigint') return value.toString();
  if (typeof value === 'boolean') return value ? 'TRUE' : 'FALSE';
  if (value instanceof Date) return quoteText(value.toISOString());
  if (typeof value === 'object') {
    /* jsonb arrives as a parsed JS object — re-serialise deterministically. */
    return quoteText(JSON.stringify(value));
  }
  return quoteText(String(value));
}

/* Everything that is not a number/boolean/NULL is a single-quoted SQL
   string. The doubled-quote escaping covers text, text[] (the driver
   parses arrays into JS arrays… see below), jsonb and uuid alike. */
function quoteText(raw: string): string {
  return `'${raw.replace(/'/g, "''")}'`;
}

type Column = { name: string; pgType: string };

async function columnsOf(table: string): Promise<Column[]> {
  const cols = await pool.query<{ column_name: string; data_type: string }>(
    `SELECT column_name, data_type
       FROM information_schema.columns
      WHERE table_schema = 'public' AND table_name = $1
      ORDER BY ordinal_position`,
    [table],
  );
  return cols.rows.map((c) => ({ name: c.column_name, pgType: c.data_type }));
}

async function dump(): Promise<void> {
  const lines: string[] = [];
  lines.push('-- astron-dev data dump');
  lines.push(`-- generated ${new Date().toISOString()}`);
  lines.push('-- Restore with: npm run db:restore   (inside a project with the same schema)');
  lines.push('-- Contains user data — do not commit or share publicly.');
  lines.push('BEGIN;');
  lines.push('');

  let totalRows = 0;
  for (const table of TABLES) {
    const columns = await columnsOf(table);
    if (columns.length === 0) {
      console.log(`   skip  ${table} (not present)`);
      continue;
    }
    const rows = await pool.query(`SELECT * FROM "${table}"`);
    if (rows.rows.length === 0) {
      console.log(`   empty ${table}`);
      continue;
    }

    const colList = columns.map((c) => `"${c.name}"`).join(', ');
    lines.push(`-- ── ${table} (${rows.rows.length} rows) ──`);
    for (const row of rows.rows as Record<string, unknown>[]) {
      const values = columns.map((c) => {
        const v = row[c.name];
        /* Decide by the column's declared type: a JS array under a text[]
           column is a Postgres array literal, but a JS array under a
           jsonb column is JSON data and must survive as JSON. */
        if (c.pgType === 'ARRAY') {
          const inner = (v as unknown[] | null)?.map((el) =>
            el === null || el === undefined ? 'NULL' : `"${String(el).replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`,
          ) ?? [];
          return quoteText(`{${inner.join(',')}}`);
        }
        if (c.pgType === 'json' || c.pgType === 'jsonb') {
          return quoteText(JSON.stringify(v));
        }
        return literal(v);
      });
      lines.push(`INSERT INTO "${table}" (${colList}) VALUES (${values.join(', ')});`);
    }
    lines.push('');
    totalRows += rows.rows.length;
    console.log(`   ok    ${table.padEnd(28)} ${String(rows.rows.length).padStart(4)} rows`);
  }

  /* Realignment: keep generated ids and the ASTRON-APP-… reference sequence
     ahead of everything we just re-inserted. */
  lines.push('-- realign generated ids and the reference sequence');
  for (const table of TABLES) {
    const hasId = await pool.query(
      `SELECT 1 FROM information_schema.columns
        WHERE table_schema = 'public' AND table_name = $1 AND column_name = 'id'
          AND column_default LIKE 'nextval%'`,
      [table],
    );
    if (hasId.rowCount) {
      lines.push(
        `SELECT setval(pg_get_serial_sequence('"${table}"', 'id'), COALESCE((SELECT MAX(id) FROM "${table}"), 0) + 1, false);`,
      );
    }
  }
  lines.push(
    `SELECT setval('application_reference_seq', COALESCE((SELECT max(NULLIF(regexp_replace(reference, '\\D', '', 'g'), '')::bigint) FROM applications WHERE reference ~ '^ASTRON-APP-[0-9]+$'), 0) + 1, false);`,
  );

  lines.push('COMMIT;');
  lines.push('');

  mkdirSync(backupDir, { recursive: true });
  writeFileSync(dumpFile, lines.join('\r\n'), 'utf8');
  const kb = (statSync(dumpFile).size / 1024).toFixed(1);
  console.log(`\nWrote ${totalRows} rows → ${dumpFile} (${kb} kB)`);
}

async function restore(): Promise<void> {
  if (!existsSync(dumpFile)) {
    console.error(`No dump found at ${dumpFile}. Run "npm run db:dump" first (on the machine that has the data).`);
    process.exit(1);
  }
  const sql = (await import('node:fs')).readFileSync(dumpFile, 'utf8');

  /* Split into statements on ";\n" — the dump only ever ends a statement
     with a semicolon at end of line, and no string literal spans lines. */
  const statements = sql
    .split(/;\r?\n/)
    .map((s) => s.replace(/^--.*$/gm, '').trim())
    /* The dump's own BEGIN/COMMIT are dropped: the restore runs inside one
       transaction of its own, and a stray COMMIT would break its atomicity. */
    .filter((s) => s.length > 0 && !/^(BEGIN|COMMIT)$/.test(s));

  const client = await pool.connect();
  let applied = 0;
  try {
    await client.query('BEGIN');
    await client.query('SET session_replication_role = replica'); // skip FK order issues
    /* Clear existing data so the restore is a clean replace, not a merge. */
    for (const table of [...TABLES].reverse()) {
      await client.query(`DELETE FROM "${table}"`);
    }
    for (const statement of statements) {
      try {
        await client.query(statement);
        applied += 1;
      } catch (error) {
        /* Comments and BEGIN/COMMIT fragments are expected to be filtered out;
           real INSERT failures must abort. */
        if (/^SELECT setval|^BEGIN$|^COMMIT$/.test(statement)) continue;
        throw error;
      }
    }
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK').catch(() => undefined);
    console.error('Restore failed — nothing was changed.');
    throw error;
  } finally {
    client.release();
  }

  console.log(`Restore complete: ${applied} statements applied from ${dumpFile}`);
  const verified = await pool.query<{ jobs: number; users: number }>(
    'SELECT (SELECT count(*) FROM jobs) AS jobs, (SELECT count(*) FROM users) AS users',
  );
  console.log(
    `Verified: jobs=${verified.rows[0]?.jobs} users=${verified.rows[0]?.users} — run npm run db:status for the full picture.`,
  );
}

const mode = process.argv[2] ?? 'dump';
if (mode === 'dump') {
  await dump();
} else if (mode === 'restore') {
  await restore();
} else {
  console.error('Usage: tsx scripts/db-dump-restore.ts [dump|restore]');
  process.exit(1);
}

await closePool();
