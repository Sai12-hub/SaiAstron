/* ═══════════════════════════════════════════════════════════════
   API SERVER ENTRY  —  npm run dev | npm start
   Starts the Express app and closes the database pool on shutdown.
   ═══════════════════════════════════════════════════════════════ */

import { app } from './app';
import { env } from './config/env';
import { closePool } from './database/pool';

const server = app.listen(env.port, () => {
  console.log(`Astron API listening on http://127.0.0.1:${env.port}/api`);
});

async function shutdown(signal: string) {
  console.log(`\nReceived ${signal} — shutting down …`);
  server.close();
  await closePool();
  process.exit(0);
}

process.on('SIGINT', () => void shutdown('SIGINT'));
process.on('SIGTERM', () => void shutdown('SIGTERM'));
