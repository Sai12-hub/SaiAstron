/* ═══════════════════════════════════════════════════════════════
   DISPOSABLE POSTGRESQL CLUSTER  —  npm run db:start

   Docker was the original plan, but Docker Desktop is not installed
   on this machine and installing it needs admin rights plus a reboot.
   embedded-postgres gives the same outcome instead: a real PostgreSQL
   server, owned by this project, with credentials that live only in
   the gitignored .env and a data directory that can be deleted at any
   time. No admin rights, no system-wide install.

   The cluster lives in .pgdata/ (gitignored) and is NOT the same server
   as anything already running on port 5432 — it listens on 55432 so it
   can never interfere with an existing installation.
   ═══════════════════════════════════════════════════════════════ */

import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { connect } from 'node:net';
import EmbeddedPostgres from 'embedded-postgres';

const envFile = resolve(process.cwd(), '.env');
if (existsSync(envFile)) process.loadEnvFile(envFile);

const dataDir = resolve(process.cwd(), process.env.PG_DATA_DIR ?? '.pgdata');
const port = Number(process.env.PG_PORT ?? 55432);
const user = process.env.PG_USER ?? 'astron';
const password = process.env.PG_PASSWORD ?? '';
const database = process.env.PG_DATABASE ?? 'astron_dev';

if (!password) {
  console.error('PG_PASSWORD is missing from .env. Run the setup step again.');
  process.exit(1);
}

function isPortOpen(target: number): Promise<boolean> {
  return new Promise((done) => {
    const socket = connect({ host: '127.0.0.1', port: target });
    socket.setTimeout(700);
    socket.once('connect', () => {
      socket.destroy();
      done(true);
    });
    socket.once('error', () => done(false));
    socket.once('timeout', () => {
      socket.destroy();
      done(false);
    });
  });
}

if (await isPortOpen(port)) {
  console.log(`PostgreSQL is already listening on 127.0.0.1:${port} — nothing to do.`);
  process.exit(0);
}

const cluster = new EmbeddedPostgres({
  databaseDir: dataDir,
  user,
  password,
  port,
  persistent: true,
  /* Force UTF8. Without this, initdb on Windows inherits the system codepage
     (WIN1252), which cannot represent the ₹, — and ’ characters this app
     stores in salaries, descriptions and message bodies. */
  initdbFlags: ['--encoding=UTF8', '--locale=C'],
  /* Quiet by default; the server logs are noisy and rarely useful in dev. */
  onLog: () => undefined,
  onError: (message) => {
    const text = String(message);
    if (!/already exists|LOG:|WARNING:/i.test(text)) console.error('[postgres]', text.trim());
  },
});

const fresh = !existsSync(resolve(dataDir, 'PG_VERSION'));
console.log(fresh ? `Initialising a new cluster in ${dataDir} …` : `Reusing cluster in ${dataDir} …`);
if (fresh) await cluster.initialise();

await cluster.start();
console.log(`PostgreSQL listening on 127.0.0.1:${port} (user "${user}")`);

try {
  await cluster.createDatabase(database);
  console.log(`Created database "${database}".`);
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  if (/already exists/i.test(message)) console.log(`Database "${database}" already exists.`);
  else throw error;
}

console.log('\nReady. Leave this running while you use `npm run dev` (API) and the frontend.');
console.log('Press Ctrl+C to stop.\n');

let stopping = false;
async function shutdown(signal: string) {
  if (stopping) return;
  stopping = true;
  console.log(`\nReceived ${signal} — stopping PostgreSQL …`);
  try {
    await cluster.stop();
    console.log('PostgreSQL stopped cleanly.');
  } catch (error) {
    console.error('Failed to stop cleanly:', error);
  }
  process.exit(0);
}

process.on('SIGINT', () => void shutdown('SIGINT'));
process.on('SIGTERM', () => void shutdown('SIGTERM'));

/* Keep the event loop alive for as long as the cluster is up. */
setInterval(() => undefined, 1 << 30);
