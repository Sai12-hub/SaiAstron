# AstronUp — run & test

## Run locally

| App | Folder | Command | URL |
|---|---|---|---|
| Website API | `astron-portal-2026-09-30` (backend as before) | as before | http://localhost:4000 |
| Website | `astron-portal-2026-09-30` | `npm run dev` | http://localhost:5173 |
| Admin API | `code/admin-backend` | `npm start` | http://localhost:4100 |
| Admin panel | `code/admin-frontend` | `npm run dev` | http://localhost:5174 |

Admin sign-in is restricted server-side by `ADMIN_ALLOWED_EMAILS` in `code/admin-backend/.env` (never commit `.env`).

## Dev-only helpers

- `/?introPhase=1..4` freezes the intro on one scene (development builds only; ignored in production).
- The intro plays once per browser session. To see it again: DevTools → Application → Session storage → delete `astronup-intro-seen`, or open a new tab.
- `prefers-reduced-motion` skips the intro and the page-transition curtain.

## End-to-end tests (Playwright, Microsoft Edge)

Tests run against servers that are already running; no browser download is needed (uses installed Edge).

```powershell
cd astron-portal-2026-09-30
$env:WEB_URL = 'http://localhost:5173'   # default 5175
$env:ADMIN_URL = 'http://localhost:5174'
$env:ADMIN_API = 'http://localhost:4100'
npm run test:e2e
```

An HTML report is written to `e2e-report/` (`npx playwright show-report e2e-report`).

Specs:
- `e2e/intro.spec.ts` — scene timeline, logo hand-off, once per session, Skip / Esc, reduced motion, no hand assets.
- `e2e/site.spec.ts` — brand logo (no filters), console errors, navigation + titles + scroll reset, module transition, 404, Intelligence Engine keyboard access, globe label, button colours, careers list, keyboard reachability.
- `e2e/mobile.spec.ts` — no horizontal overflow on main pages, burger drawer, mobile intro.
- `e2e/admin.spec.ts` — sign-in screen, allow-list refusal (API + UI), protected admin endpoints return 401/403 without a session.

Not automated (need a real admin session or a disposable test database): admin CRUD, application status changes, candidate sign-up. Run those by hand, or add a seeded test admin to a separate test database and extend `admin.spec.ts`.
