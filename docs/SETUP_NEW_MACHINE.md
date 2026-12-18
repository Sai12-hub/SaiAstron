# SETUP_NEW_MACHINE.md — Running the project on another laptop

The repository contains **all code and the database schema** — but NOT your
data. Two things are deliberately gitignored and never travel with the repo:

| Path | What it is | Why it is gitignored |
|---|---|---|
| `.pgdata/` | The actual PostgreSQL data files (the embedded dev cluster) | Machine-specific binaries, can be rebuilt from migrations + seeds |
| `.env` | Passwords and connection secrets | Secrets — each machine generates its own |

The schema is versioned SQL in `server/db/migrations/`, and the app is happy
with an **empty database**: migrations create every table and `db:seed` loads
development content. So a new laptop needs no copy of `.pgdata/` at all.

## 1. Prerequisites

- **Node.js ≥ 20** (Node 24 is what the current machine runs) — includes
  `process.loadEnvFile`, used by `server/config/env.ts`. No Python, no
  PostgreSQL install, no Docker: the dev cluster is downloaded and run by
  `embedded-postgres` inside `node_modules`.
- **Git** to clone the repo.

```powershell
git clone https://github.com/AstronIQ/Astron-Website.git
cd Astron-Website
npm install
```

## 2. Create `.env` (per machine)

Copy the template and fill in the two required values:

```powershell
copy .env.example .env
```

```text
DATABASE_URL=postgresql://astron:<a-password-you-choose>@127.0.0.1:55432/astron_dev
PORT=4000
SESSION_TTL_DAYS=30
PG_DATA_DIR=.pgdata
PG_USER=astron
PG_PASSWORD=<the-same-password>
PG_DATABASE=astron_dev
```

The `DATABASE_URL` password must match `PG_PASSWORD` — the cluster user is
created with it on first start. Any non-empty password works; nothing is
shared with other machines.

## 3. First run

```powershell
npm run db:start      # downloads/initialises the cluster in .pgdata (first time)
npm run db:migrate    # creates all 11 migrations' worth of tables
npm run db:seed       # dev content + admin login admin@gmail.com / Admin@123
```

Keep `db:start` running in one terminal, then in a second terminal:

```powershell
npm run server        # API on http://127.0.0.1:4000
npm run dev           # Vite on http://localhost:5173 (proxies /api)
```

## 4. Verify

```powershell
npm run typecheck:server
npm run db:status     # PostgreSQL version, 11/11 migrations, row counts
npm run db:smoke      # 42 end-to-end API checks (needs the API running)
```

## 5. Bring your real data (three ways)

### Fastest — the project's own dump (no pgAdmin, no extra tools)

On the machine that has the data:

```powershell
npm run db:dump      # writes backup/astron-dev-data.sql
```

Copy that one file to the new laptop into the project's `backup/` folder,
then after steps 1–3:

```powershell
npm run db:restore   # replaces all rows with the dump's content
```

`npm run start-all` restores the dump automatically when it finds it, so a
zip built with `npm run share:zip` needs no manual restore at all.

### Via pgAdmin 4 (bundled pg_dump)

Migrations + seeds give a working dev database, not your current rows. If the
new laptop must start from the old machine's data, dump it there first. The
embedded cluster ships no `pg_dump`, but **pgAdmin 4 bundles one** — on the old
machine run (adjust the pgAdmin version):

```powershell
& "$env:ProgramFiles\PostgreSQL\17\pgAdmin 4\runtime\pg_dump.exe" `
  --host=127.0.0.1 --port=55432 --username=astron --format=custom `
  --file=astron-dev.dump astron_dev
```

...or point pgAdmin's GUI (right-click database → Backup) at
host `127.0.0.1`, port `55432`. Copy `astron-dev.dump` to the new laptop and,
after completing steps 1–3 with the **same** `PG_PASSWORD` and database name:

```powershell
& "$env:ProgramFiles\PostgreSQL\17\pgAdmin 4\runtime\pg_restore.exe" `
  --host=127.0.0.1 --port=55432 --username=astron --clean --if-exists `
  --dbname=astron_dev astron-dev.dump
```

The dump is platform-independent (custom format), so Windows → Windows,
Windows → Mac and Mac → Windows all work. Keep it out of git: it contains
user data.

## Troubleshooting

- **`PG_PASSWORD is missing from .env`** — `.env` was not created; go to step 2.
- **Port 55432 already in use** — another instance of this project (or a
  stale `postgres.exe`) is listening. Stop it, or change `PG_PORT` in `.env`
  and the matching port inside `DATABASE_URL`.
- **Password authentication failed** — the cluster was initialised with a
  different password than `DATABASE_URL` uses. Delete `.pgdata/` and repeat
  step 3 (destroys local dev data only).
- **Encoding errors on ₹ / — / ’** — the cluster is force-initialised with
  `--encoding=UTF8 --locale=C` by `scripts/pg-start.ts`; never create the
  database with a different tool.
