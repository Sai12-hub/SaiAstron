/* ═══════════════════════════════════════════════════════════════
   EXPRESS APPLICATION
   Express 5 + node-postgres. Builds the app without listening, so the
   same instance can be started by server.ts or imported by tests.

   Boot order matters: JSON body parsing, then session resolution, then
   routes, then the 404 handler, then the error handler last.
   ═══════════════════════════════════════════════════════════════ */

import cors from 'cors';
import express from 'express';
import { env } from './config/env';
import { query } from './database/pool';
import { attachSession } from './middleware/auth';
import { errorHandler, notFoundHandler } from './middleware/error';
import { apiRoutes } from './routes';

export const app = express();

/* Behind a reverse proxy in production (nginx, load balancers…). */
app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use(express.json({ limit: '1mb' }));

/* In development the frontend's Vite server proxies /api, so the browser
   sees one origin. When the frontend is deployed on its own domain, list
   it in CORS_ORIGIN; `credentials` is required for the httpOnly session
   cookies. Unset CORS_ORIGIN reflects any origin (development only). */
app.use(cors({ origin: env.corsOrigin, credentials: true }));

/* Resolves the session once per request and populates req.user / req.admin. */
app.use(attachSession);

app.get('/api/health', async (_req, res) => {
  const [row] = await query<{ now: Date; version: string }>(
    'SELECT now() AS now, version() AS version',
  );
  res.json({
    status: 'ok',
    database: 'connected',
    postgres: row?.version.split(' ').slice(0, 2).join(' '),
    time: row?.now,
  });
});

app.use('/api', apiRoutes);

app.use(notFoundHandler);
app.use(errorHandler);
