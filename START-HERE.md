# START HERE — Astron company portal (frontend)

The project is split into two folders that sit side by side:

  astron-portal-2026-09-30/   ← this folder: React + Vite website
  astron-portal-backend/      ← Express + PostgreSQL API and the data

## What you need (once)

  Node.js 20 or newer — https://nodejs.org (the LTS installer).
  Nothing else: no PostgreSQL, no Docker.

## Run it (two terminals)

  Terminal 1 — backend:
    cd astron-portal-backend
    npm install
    npm run start-all          (database + API on http://127.0.0.1:4000)

  Terminal 2 — frontend:
    cd astron-portal-2026-09-30
    npm install
    npm run dev                (website on http://localhost:5173)

## Open it

  Frontend:    http://localhost:5173
  Admin panel: http://localhost:5173/admin
  Sign in:     admin@gmail.com / Admin@123   (development data)

## How they talk

  The browser only calls /api/*. In development Vite forwards /api to
  the backend (VITE_API_PROXY_TARGET in .env, default port 4000).
  For production, either reverse-proxy /api to the backend or build
  with VITE_API_BASE_URL=https://your-api-host (see .env.example and
  the backend README).

## Stop it

  Ctrl+C in each terminal. Data stays in astron-portal-backend/.pgdata.

## Troubleshooting

  "Cannot reach the server" in the site → the backend is not running.
  Port already in use → close the other terminal, or change PORT in the
  backend .env AND VITE_API_PROXY_TARGET in this folder's .env.
