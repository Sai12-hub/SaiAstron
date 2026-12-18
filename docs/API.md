# API.md — endpoint reference

Base URL in dev: `http://127.0.0.1:4000` (the Vite dev server proxies `/api`
there, so the browser uses relative URLs). Sessions travel in httpOnly
cookies (`credentials: 'include'`); the candidate and admin portals have
separate cookies. Every error uses one envelope:

```json
{ "error": { "status": 400, "code": "bad_request", "message": "…" } }
```

Status codes: `400` bad request · `401` sign in first · `403` wrong role ·
`404` missing · `409` conflict · `422` invalid values · `500` server error.
Validation happens on **frontend (UX) + backend (security) + database
(constraints)** — never frontend alone.

## Candidate portal — `/api/auth`

| Method | URL | Body | Response |
|---|---|---|---|
| POST | `/auth/signup` | `{ firstName, middleName?, lastName }` **or** `{ name }`, `{ email, password, confirmPassword }` | `201 AuthUser` |
| POST | `/auth/signin` | `{ email, password, remember? }` | `200 AuthUser` + cookie |
| POST | `/auth/signout` | — | `200 null` |
| GET | `/auth/me` | — | `200 AuthUser \| null` |
| POST | `/auth/reset-password` | `{ email, password, confirmPassword }` | `200 null` (invalidates all sessions) |

Same five routes exist under `/api/admin/auth/*` for administrators
(`name` instead of name parts on sign-up, stricter password rule).

## Jobs

| Method | URL | Auth | Notes |
|---|---|---|---|
| GET | `/api/jobs?q=` | public (published only; admin cookie reveals drafts) | search by title/location |
| GET | `/api/jobs/:id` | same split as list | drafts 404 for visitors |
| POST | `/api/admin/jobs` | admin | `201 Job` |
| PUT | `/api/admin/jobs/:id` | admin | preserves `fullDescription` when omitted |
| DELETE | `/api/admin/jobs/:id` | admin | applications survive (`job_id → NULL`, snapshot keeps title) |

## Applications

| Method | URL | Auth | Notes |
|---|---|---|---|
| POST | `/api/applications` | public | `201 Application` + generated `reference` |
| GET | `/api/applications/status/:reference` | public (own record) | `{ reference, jobTitle, stage, submittedAt, statusUpdatedAt, … }` |
| GET | `/api/admin/applications` | admin | full list |
| GET | `/api/admin/applications/:id` | admin | detail |
| GET | `/api/admin/applications/:id/history` | admin | status transitions |
| PATCH | `/api/admin/applications/:id/status` | admin | `{ status }` — transactional w/ history + audit |
| DELETE | `/api/admin/applications/:id` | admin | removes record |

Candidate status maps `New→Applied, Review→Reviewed, Shortlisted→Processing,
Rejected→Rejected` (the public tracker reads this, not the admin list).

## Messages (contact / inquiry)

| Method | URL | Auth | Notes |
|---|---|---|---|
| POST | `/api/messages` | public | honeypot `website` field; `source: contact \| inquiry` , `topic` optional |
| GET | `/api/admin/messages` | admin | inbox |
| GET | `/api/admin/messages/:id` | admin | detail |
| PATCH | `/api/admin/messages/:id/read` | admin | → `Read` |
| POST | `/api/admin/messages/:id/reply` | admin | `{ reply }` |
| DELETE | `/api/admin/messages/:id` | admin | removes record |

## Activities & categories

| Method | URL | Auth | Notes |
|---|---|---|---|
| GET | `/api/activities?q=` | public (no drafts; admin cookie reveals drafts) | |
| GET | `/api/activities/:id` | public | |
| POST / PUT / DELETE | `/api/admin/activities[/:id]` | admin | accepts `categoryId` **or** existing `category` name |
| GET | `/api/activity-categories` | public | the admin dropdown source — never hardcoded |
| POST / PUT / DELETE | `/api/admin/activity-categories[/:id]` | admin | delete blocked (`409`) while in use |

## Users, settings, subscribers, log (admin)

| Method | URL | Notes |
|---|---|---|
| GET | `/api/admin/users` | never exposes password hashes |
| PATCH | `/api/admin/users/:id` | `{ username, role, status }`; last active admin is protected |
| DELETE | `/api/admin/users/:id` | cannot delete self or the last admin |
| GET | `/api/settings` | public: counters, contact details/topics/meta, availability |
| PUT | `/api/admin/settings` | partial groups — commits atomically |
| POST | `/api/subscribers` | `{ email }` → `{ already: boolean }` (idempotent) |
| GET | `/api/admin/subscribers` | admin list |
| DELETE | `/api/admin/subscribers/:id` | admin remove |
| GET | `/api/admin/log?limit=` | audit feed `{ id, at, actor, action }` |

`GET /api/health` reports `{ status, database, postgres, time }`.
