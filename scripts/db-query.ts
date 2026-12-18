/* ═══════════════════════════════════════════════════════════════
   DATABASE QUERY  —  npm run db:query -- "SELECT ..."

   Runs any SQL against the project's local PostgreSQL and prints the
   rows as a table. Quick way to "see the database" from the terminal.

   Examples:
     npm run db:query -- "SELECT * FROM jobs"
     npm run db:query -- "SELECT email, role, status FROM users"
     npm run db:query -- "SELECT count(*) FROM applications"

   Needs the database running (npm run db:start). Uses the connection
   from .env — credentials are never typed or printed.
   ═══════════════════════════════════════════════════════════════ */

import { closePool, query } from '../database/pool';

const sql = process.argv.slice(2).join(' ').trim();

if (!sql) {
  console.error('Usage: npm run db:query -- "SELECT ..."');
  process.exitCode = 2;
} else {
  const started = Date.now();
  try {
    const rows = await query(sql);
    if (rows.length === 0) {
      console.log('(0 rows)');
    } else {
      console.table(rows);
    }
    console.log(`${rows.length} row(s) in ${Date.now() - started} ms`);
  } catch (error) {
    console.error('Query failed:', error instanceof Error ? error.message : error);
    process.exitCode = 1;
  } finally {
    await closePool();
  }
}
