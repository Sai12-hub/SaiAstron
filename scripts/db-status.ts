/* ═══════════════════════════════════════════════════════════════
   DATABASE STATUS  —  npm run db:status

   Prints the server version, which migrations are applied vs present
   on disk, and a row count per table. Read-only.
   ═══════════════════════════════════════════════════════════════ */

import { readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { closePool, query } from '../database/pool';

const here = dirname(fileURLToPath(import.meta.url));
const migrationsDir = join(here, '..', 'database', 'migrations');

async function main(): Promise<void> {
  const [server] = await query<{ version: string }>('SELECT version() AS version');
  console.log(server?.version.split(' ').slice(0, 3).join(' '));

  const files = readdirSync(migrationsDir)
    .filter((name) => name.endsWith('.sql'))
    .sort();
  const applied = new Set(
    (await query<{ version: string }>('SELECT version FROM schema_migrations')).map(
      (row) => row.version,
    ),
  );
  const pending = files.filter((file) => !applied.has(file));

  console.log(`\nMigrations: ${files.length - pending.length}/${files.length} applied`);
  for (const file of pending) console.log(`   PENDING  ${file}`);

  const tables = await query<{ table_name: string }>(
    `SELECT table_name FROM information_schema.tables
      WHERE table_schema = 'public' AND table_type = 'BASE TABLE'
      ORDER BY table_name`,
  );

  console.log('\nTables:');
  for (const table of tables) {
    if (table.table_name === 'schema_migrations') continue;
    const [row] = await query<{ total: number }>(
      `SELECT count(*)::int AS total FROM "${table.table_name}"`,
    );
    console.log(`   ${table.table_name.padEnd(26)} ${String(row?.total ?? 0).padStart(6)} rows`);
  }
}

try {
  await main();
} catch (error) {
  console.error('db:status failed:', error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  await closePool();
}
