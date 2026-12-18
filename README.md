# Astron portal — backend (API)

Express 5 + PostgreSQL REST API for the AstronUp website.
The frontend lives in its own project (`astron-portal-2026-09-30`) and talks
to this API over `/api/*`.

## Run it

Requires Node.js 20+. No PostgreSQL install needed — a private, embedded
cluster is created inside this folder (`.pgdata/`).

```bash
npm install
npm run start-all
```

`start-all` creates `.env`, starts PostgreSQL, applies migrations, seeds dev
content, restores `backup/astron-dev-data.sql` into a brand-new database
(first run only) and starts the API on http://127.0.0.1:4000/api.

Then start the frontend in the other project (`npm run dev` there) and open
http://localhost:5173. Dev admin login: `admin@gmail.com` / `Admin@123`.

## Structure

```
server.ts          starts the HTTP listener (npm run dev / npm start)
app.ts             builds the Express app: CORS, JSON, session, routes, errors
config/            environment (.env) — the only place config is read
routes/            URL → controller map (routes/index.ts mounts every feature)
controllers/       HTTP in/out only: read req, call a service, send JSON
services/          validation + business rules + audit trail
repositories/      SQL access, one file per table group
database/          pool + transactions, migrations/, seeds/, migrate.ts
middleware/        session resolution / auth guards, error handling
utils/             cookies, errors, validation, row→DTO mappers, audit
types/             API contract types (mirrored in the frontend's src/types/api.ts)
scripts/           local PostgreSQL, start-all, db dump/restore/status/query, smoke test
backup/            data dump restored on first run (contains user data — never commit)
docs/              API, database, authorization and architecture notes
```

## Scripts

| Command | What it does |
|---|---|
| `npm run start-all` | DB + migrations + seed + API in one console (`--restore` reloads the backup) |
| `npm run dev` | API only, with reload on change (DB must be running) |
| `npm start` | API only, no watch |
| `npm run db:start` | start the embedded PostgreSQL |
| `npm run db:migrate` / `db:reset` | apply migrations / drop everything and re-apply |
| `npm run db:seed` | insert dev content (idempotent) |
| `npm run db:dump` / `db:restore` | write / load `backup/astron-dev-data.sql` |
| `npm run db:status` / `db:query -- "SQL"` | inspect the database |
| `npm test` | end-to-end smoke test against the running API |
| `npm run typecheck` | TypeScript check |

## Deploying frontend and API separately

* Serve the API behind HTTPS and set `NODE_ENV=production`, `DATABASE_URL`,
  `CORS_ORIGIN=https://your-frontend.example`.
* Same site (e.g. `www.example.com` + `api.example.com`): keep
  `COOKIE_CROSS_SITE=false`.
* Different sites: set `COOKIE_CROSS_SITE=true`.
* Build the frontend with `VITE_API_BASE_URL=https://api.example.com`
  (or keep it empty and reverse-proxy `/api` to this server).
