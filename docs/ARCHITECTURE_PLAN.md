# Astron — Backend & PostgreSQL Architecture Plan

> Phase 1 (Audit) and Phase 2 (Architecture) deliverable.
> Status: **awaiting PostgreSQL credentials before Phase 3**.

---

## 0. Audit summary — what actually exists today

### Stack (verified from `package.json`)

| Layer | Reality |
|---|---|
| UI | React 19, MUI 7, Emotion |
| Routing | `react-router-dom` 7 |
| State / data | Redux Toolkit 2 + **RTK Query** |
| Build | Vite 6, TypeScript 5.7 |
| PDF parsing | `pdfjs-dist` (client-side ATS scoring) |
| Source files | 51 files under `src/` |

### Backend status: **there is no backend**

There is **no** Node server, **no** Express, **no** `pg`, **no** ORM, **no**
migrations, and **no** database driver. `package.json` has 16 dependencies and
none of them talk to a database.

What looks like a backend is a **browser-side simulation**:

| File | What it really is |
|---|---|
| `src/server/db.ts` | A fake "database" that persists to `localStorage` under the key `astron-db`. Seeded on first load, version-tagged (`DB_VERSION = 3`). |
| `src/server/api.ts` | A fake "API". Plain functions that mutate the in-memory/localStorage object and throw `ApiError`. |
| `src/server/client.ts` | RTK Query wired to a **`localBaseQuery`** — a baseQuery that is not HTTP at all. It receives a closure `{ fn }`, calls it, and JSON-clones the result. |
| `src/server/linkedin.ts` | Genuinely real LinkedIn OAuth, but run **in the browser** using `VITE_LINKEDIN_*` env vars. The client secret is exposed to the browser. |

Consequences that matter for this task:

1. **No network boundary.** Nothing is validated server-side. Every mutation runs
   in the user's own browser, so any user can edit any record via devtools.
2. **Authorization is cosmetic.** `requireAdmin()` in `api.ts` reads a
   `sessionStorage` flag. Changing that flag in devtools grants full admin.
3. **Passwords use FNV-1a with a hardcoded pepper** (`hashPassword` in `db.ts`)
   — a non-cryptographic string hash. It is not a password hash.
4. **`tsconfig.json` includes `src` only**, so a `server/` folder must be added
   to the type-check story deliberately.
5. **`vite.config.ts` does not exist.** Vite runs on defaults, so there is no
   dev proxy. One must be added for `/api` → backend.
6. **No `.env` file exists**, and `.gitignore` does not ignore one. This must be
   fixed before any credential is written.

### Existing database status

* PostgreSQL **is running** on `127.0.0.1:5432`.
  Verified: TCP connect succeeded and the server answered `N` to a protocol
  `SSLRequest` (PostgreSQL's "SSL not supported" reply), with 13 `postgres.exe`
  processes and a `pg_ctl` supervisor alive.
* The installation is **not visible to this shell**: `psql` is not on `PATH`,
  no `HKLM\SOFTWARE\PostgreSQL\Installations` key exists, and process executable
  paths are unreadable (the server runs under a different account).
* **There is no `.env`, no `DATABASE_URL`, and no credentials anywhere in the
  repo.** No existing schema, tables, or project-owned role could be found.
* Conclusion: the project has **never talked to this database**. There is
  nothing to migrate and nothing to preserve — Phase 3 starts from a clean
  database.

### Dead code found (safe to delete during Phase 4)

`src/data/adminData.ts` exports `initialAdminJobs`, `initialApplications`,
`initialMessages`, `initialActivities`. A repo-wide search found **zero
importers** — leftovers from the pre-RTK-Query admin. The file's *types* are
still referenced by `src/redux/store.ts`, so the types must be re-homed to

---

## 1. Complete page inventory

Derived from `src/routes/AppRoutes.tsx` — 34 routes, 26 distinct page
components.

```
Astron
│
├── Public site (PublicLayout)
│   ├── 01  /                            HomeLanding    (+ LinkedInGate relay)
│   ├── 02  /about                       About
│   ├── 03  /services                    Services
│   ├── 04  /activities                  Activities
│   ├── 05  /contact                     Contact        [form]
│   ├── 06  /apply                       Apply          [form]
│   ├── 07  /our-thoughts                OurThoughts
│   ├── 08  /privacy                     Privacy
│   │
│   └── Careers platform
│       ├── 09  /careers                        CareersLanding
│       ├── 10  /careers/jobs                   Jobs          [search + filter]
│       ├── 11  /careers/jobs/:id               JobDetailPlatform
│       ├── 12  /careers/apply/:id              ApplicationWizard [steps + PDF]
│       ├── 13  /careers/signup/:id             CandidateSignup  [form]
│       ├── 14  /careers/application-status     ApplicationStatus
│       ├── 15  /careers/application-status/:id ApplicationStatus
│       ├── 16  /careers/faq                    CareersFaq
│       ├── 17  /careers/life-at-astron         LifeAtAstron
│       └── 18  /careers/:id                    JobDetail (legacy)
│
├── Candidate accounts
│   ├── 19  /user/sign-in             UserSignIn        [form]
│   ├── 20  /user/sign-up             UserSignUp        [first/middle/last]
│   └── 21  /user/forgot-password     UserForgotPassword[form]
│
└── Admin (adminTheme)
    ├── 22  /admin/reset-password     ResetPassword     [form]
    ├── 23  /admin                    AdminOverview     [stats + activity feed]
    ├── 24  /admin/jobs               JobsList          [table, search, filter, del]
    ├── 25  /admin/jobs/add|edit/:id  JobEditor         [large form]
    ├── 26  /admin/applications       ApplicationsList  [table, search, filter]
    ├── 27  /admin/applications/:id   ApplicationDetails[status workflow]
    ├── 28  /admin/contact-messages   MessagesList      [table, search, filter]
    ├── 29  /admin/contact-messages/:id MessageDetails  [read + reply]
    ├── 30  /admin/activities         ActivitiesList    [table, search, filter, del]
    ├── 31  /admin/activities/add|edit/:id ActivityEditor
    ├── 32  /admin/site-content       SiteContentSettings [5 edit groups]
    ├── 33  /admin/users              UsersList         [role/status editing]
    └── 34  /admin/subscribers        SubscribersList   [table, delete]
```

**No charts exist** in this codebase. `AdminOverview` renders stat cards and a
recent-activity feed; no chart library is installed. Charts are therefore **not**
part of this implementation.

---

## 2. Required PostgreSQL tables

Derived from what the pages actually persist — **not** from the prompt's example
list. Eleven tables.

### 2.1 `users`
Backs: UserSignUp, UserSignIn, AdminSignUp, AdminSignIn, ResetPassword,
AdminUsers, and every `requireAdmin` check.

| Column | Type | Notes |
|---|---|---|
| `id` | `bigserial PK` | |
| `first_name` | `text NOT NULL` | |
| `middle_name` | `text NULL` | |
| `last_name` | `text NOT NULL` | |
| `username` | `text NOT NULL` | Display name composed from the three parts |
| `email` | `citext NOT NULL UNIQUE` | |
| `password_hash` | `text NOT NULL` | **bcrypt**, replacing the FNV-1a fake |
| `role` | `text NOT NULL` | `CHECK (role IN ('user','admin'))` |
| `status` | `text NOT NULL` | `CHECK (status IN ('Active','Suspended'))` |
| `joined_on` | `date NOT NULL DEFAULT CURRENT_DATE` | |
| `created_at` / `updated_at` | `timestamptz NOT NULL DEFAULT now()` | |

> **A real bug this fixes.** `UserSignUp` collects *first / middle / last* name
> but line 249 collapses them into one `username` string and discards the parts.
> The three columns above stop that data loss. `username` is kept so the existing
> admin table and header chip keep working unchanged.

### 2.2 `sessions`
Replaces the `sessionStorage` / `localStorage` session keys in `api.ts`.
Enables real logout and a working "remember me".

`id uuid PK` (the token), `user_id FK → users ON DELETE CASCADE`,
`portal text CHECK (portal IN ('user','admin'))`,
`expires_at timestamptz NOT NULL`, `created_at`, `last_seen_at`.
Index on `user_id`; index on `expires_at` for pruning.

### 2.3 `jobs`
Backs: Jobs, JobDetailPlatform, JobDetail, CareersLanding, ChooseMission,
FitSection, ApplicationWizard, and every admin job screen.

Scalar columns mirror the `Job` type: `title`, `location`, `type`, `team`,
`description`, `full_description`, `salary`, `experience`, `experience_level`,
`work_mode`, `posted_at`, `image`, `why_matters`, `hiring_process`,
`status CHECK (status IN ('Published','Draft'))`, timestamps.

The five ordered string lists (`skills`, `qualifications`, `responsibilities`,
`requirements`, `benefits`) are stored as **`text[]`** columns.

> **Why arrays and not five join tables.** These are single-valued attributes of
> a job holding plain ordered strings with no attributes of their own and no
> independent identity — never queried alone, never referenced elsewhere.
> `text[]` keeps the schema honest without five near-identical tables, and can
> still be searched with a GIN index if that is ever needed. Recorded here so the
> choice is deliberate rather than accidental.

### 2.4 `applications`
Backs: ApplicationWizard, ApplicationStatus, ApplicationsList,
ApplicationDetails.

`id bigserial PK`, `reference text NOT NULL UNIQUE` (`ASTRON-APP-0001`),
`job_id FK → jobs ON DELETE SET NULL` (nullable — `api.ts` currently keeps
applications alive when a job is deleted), `candidate_name`, `email`, `phone`,
`city`, `country`, `address_line1`, `address_line2`, `education`,
`education_sub`, `work_style`, `interest`, `why_fit`, `note`, `resume_file`,
`github_url`, `linkedin_url`, `portfolio_url` (the three flat `links` fields,
unfolded), `ats_score smallint CHECK (ats_score BETWEEN 0 AND 100)`,
`ats_verdict`, `referral_code`,
`status CHECK (status IN ('New','Review','Shortlisted','Rejected'))`,
`applied_on date NOT NULL`, timestamps, `certifications text[]`.

> **Noted limitation.** The wizard stores `resumeFile: file.name` — only the
> *filename*, never the file. The PDF is read in-browser by `pdfjs-dist` to
> compute the ATS score and then discarded. So `resume_file` is a label, and the
> admin cannot download the resume. Real file storage is a **separate decision**
> (see §8) — I am not silently pretending it exists.

### 2.5 `application_status_history`
`id`, `application_id FK ON DELETE CASCADE`, `from_status`, `to_status`,
`changed_by FK → users ON DELETE SET NULL`, `changed_at`.
Backs the `statusUpdatedAt` trail behind the candidate ApplicationStatus page
and the admin status workflow. Index on `(application_id, changed_at DESC)`.

### 2.6 `contact_messages`
Backs: Contact, Apply, MessagesList, MessageDetails.

`id`, `name`, `email`, `phone`, `company`, `subject`, `message`, `topic`,
`source CHECK (source IN ('contact','inquiry'))`,
`status CHECK (status IN ('Unread','Read'))`, `reply`, `replied_on date`,
`received_on date NOT NULL`, timestamps. Index on `(status, received_on DESC)`.

### 2.7 `activity_categories`
`id serial PK`, `name text NOT NULL UNIQUE`, `slug text NOT NULL UNIQUE`,
`sort_order int NOT NULL DEFAULT 0`, `created_at`.

> **Why this table exists.** `Activity.category` is currently a hardcoded
> TypeScript union of five values and the admin editor renders its dropdown from
> that constant. Requirement 18 says configurable values must not be hardcoded in
> the frontend. Seeded with the five existing values, so the user sees no change,
> but it becomes admin-manageable.

### 2.8 `activities`
Backs: Activities (public), ActivitiesList, ActivityEditor.

`id`, `title`, `description`, `activity_date date NOT NULL`, `location`,
`image_name`, `category_id FK → activity_categories ON DELETE RESTRICT`,
`status CHECK (status IN ('Upcoming','Draft','Completed'))`, timestamps.
Index on `(status, activity_date DESC)`.

### 2.9 `subscribers`
`id`, `email citext NOT NULL UNIQUE`, `subscribed_on date NOT NULL`,
`created_at`. Backs the footer newsletter form and SubscribersList.

### 2.10 `site_settings`
`key text PK`, `value jsonb NOT NULL`, `updated_at`, `updated_by FK → users`.

One row per settings group, matching the five groups the SiteContentSettings
page already edits: `counters`, `contact_details`, `contact_topics`,
`contact_meta`, `availability`. The settings service composes them back into the
**exact `SiteSettings` shape the frontend already expects**, so no frontend type
changes are needed.

### 2.11 `audit_logs`
`id bigserial PK`, `actor text NOT NULL`,
`actor_user_id FK → users ON DELETE SET NULL`, `action text NOT NULL`,
`entity_type text`, `entity_id text`, `created_at timestamptz NOT NULL DEFAULT now()`.
Replaces the in-memory `log` array (which truncates at 100 entries and vanishes
on refresh). Backs the AdminOverview activity feed.
Index on `(created_at DESC)`.

### 2.12 Tables I am deliberately **not** creating

| Candidate | Why not |
|---|---|
| `roles`, `permissions`, `user_roles`, `role_permissions` | The app has exactly two roles and **no permission-matrix UI exists**. Requirement 27 forbids over-engineering. `users.role` with a `CHECK` constraint is the correct fit. |
| `notifications` | No notifications UI exists anywhere in the codebase. |
| `feature_usage`, `user_activity` | No usage tracking exists; `audit_logs` already covers the admin feed. |
| `profiles` (separate table) | A 1:1 split of `users` would be pure duplication. |
| analytics / chart tables | No charts in the app. |

---

## 3. Relationships

```
users ─┬─< sessions                    (1:N, ON DELETE CASCADE)
       ├─< audit_logs                  (1:N, ON DELETE SET NULL)
       ├─< site_settings.updated_by    (1:N, ON DELETE SET NULL)
       └─< application_status_history  (1:N, ON DELETE SET NULL)

jobs ────< applications                 (1:N, ON DELETE SET NULL)

applications ──< application_status_history (1:N, ON DELETE CASCADE)

activity_categories ──< activities      (1:N, ON DELETE RESTRICT)
   ↳ RESTRICT, not CASCADE: deleting a category must not silently delete the
     company's activity records. The admin must reassign or delete them first.

users ╳ roles / permissions            (NOT a table — see §2.12)
```

Cardinality summary:

| Relationship | Type | Rule |
|---|---|---|
| users → sessions | 1:N | CASCADE (sessions are worthless without the user) |
| users → audit_logs | 1:N | SET NULL (the log outlives the account) |
| jobs → applications | 1:N | SET NULL (spec §2.4 — preserves the `deleteJob` behaviour) |
| applications → status history | 1:N | CASCADE |
| activity_categories → activities | 1:N | RESTRICT |
| site_settings → users | N:1 | SET NULL |

There are **no many-to-many relationships** in this application.

---

## 4. Required API endpoints

The endpoint set is driven by `src/server/client.ts` — every RTK Query endpoint
there must end up with a real HTTP counterpart, so no page loses functionality.

### Auth — candidate portal
| Method | URL | Auth | Role |
|---|---|---|---|
| POST | `/api/auth/signup` | public | — |
| POST | `/api/auth/signin` | public | — |
| POST | `/api/auth/signout` | session | user |
| GET | `/api/auth/me` | session | user |
| POST | `/api/auth/reset-password` | public | — |

### Auth — admin portal
| Method | URL | Auth | Role |
|---|---|---|---|
| POST | `/api/admin/auth/signin` | public | — |
| POST | `/api/admin/auth/signup` | public | — |
| POST | `/api/admin/auth/signout` | session | admin |
| GET | `/api/admin/auth/me` | session | admin |
| POST | `/api/admin/auth/reset-password` | public | — |

### Jobs
| Method | URL | Auth | Role |
|---|---|---|---|
| GET | `/api/jobs` | public | — |
| GET | `/api/jobs/:id` | public | — |
| POST | `/api/admin/jobs` | session | admin |
| PUT | `/api/admin/jobs/:id` | session | admin |
| DELETE | `/api/admin/jobs/:id` | session | admin |

### Applications
| Method | URL | Auth | Role |
|---|---|---|---|
| POST | `/api/applications` | public | — |
| GET | `/api/applications/status/:reference` | public | — |
| GET | `/api/admin/applications` | session | admin |
| GET | `/api/admin/applications/:id` | session | admin |
| PATCH | `/api/admin/applications/:id/status` | session | admin |
| DELETE | `/api/admin/applications/:id` | session | admin |

### Messages
| Method | URL | Auth | Role |
|---|---|---|---|
| POST | `/api/messages` | public | — |
| GET | `/api/admin/messages` | session | admin |
| GET | `/api/admin/messages/:id` | session | admin |
| PATCH | `/api/admin/messages/:id/read` | session | admin |
| POST | `/api/admin/messages/:id/reply` | session | admin |
| DELETE | `/api/admin/messages/:id` | session | admin |

### Activities + categories
| Method | URL | Auth | Role |
|---|---|---|---|
| GET | `/api/activities` | public | — |
| GET | `/api/activity-categories` | public | — |
| POST · PUT · DELETE | `/api/admin/activities[/:id]` | session | admin |
| POST · PUT · DELETE | `/api/admin/activity-categories[/:id]` | session | admin |

### Users, settings, subscribers, log
| Method | URL | Auth | Role |
|---|---|---|---|
| GET | `/api/admin/users` | session | admin |
| PATCH | `/api/admin/users/:id` | session | admin |
| DELETE | `/api/admin/users/:id` | session | admin |
| GET | `/api/settings` | public | — |
| PUT | `/api/admin/settings` | session | admin |
| POST | `/api/subscribers` | public | — |
| GET | `/api/admin/subscribers` | session | admin |
| DELETE | `/api/admin/subscribers/:id` | session | admin |
| GET | `/api/admin/log` | session | admin |

### Response & error contract (uniform)

Success: the resource, or `{ data: ... }`.
Errors: `{ error: { status, code, message, details? } }` with
`400 / 401 / 403 / 404 / 409 / 422 / 500`. `409` is new — it is the correct code
for duplicate email, which `api.ts` currently reports as a `400`.

### Authorization enforcement
`requireAuth` / `requireAdmin` become **Express middleware** that validates the
session token server-side. The browser can no longer forge a role by editing
`sessionStorage`. This is the central security fix of the whole task.

---

## 5. Page → Backend → Database matrix

**The master mapping.** Backend modules use the feature-first layout from the
brief (`<feature>/<feature>.routes.ts` · `.controller.ts` · `.service.ts` ·
`.repository.ts`).

| # | Page | Frontend file | API | Backend module | PostgreSQL tables | Auth | Admin? |
|---|---|---|---|---|---|---|---|
| 01 | Home | `pages/HomeLanding.tsx` | `GET /settings` | `settings` | `site_settings` | — | ✓ Site content |
| 02 | About | `pages/PublicPages.tsx` | `GET /settings` | `settings` | `site_settings` | — | ✓ |
| 03 | Services | `pages/PublicPages.tsx` | `GET /settings` | `settings` | `site_settings` | — | ✓ |
| 04 | Activities | `pages/PublicPages.tsx` | `GET /activities`, `GET /activity-categories` | `activities` | `activities`, `activity_categories` | — | ✓ |
| 05 | Contact | `pages/PublicPages.tsx` | `GET /settings`, `POST /messages` | `messages` | `contact_messages`, `site_settings` | — | ✓ Messages |
| 06 | Apply | `pages/PublicPages.tsx` | `POST /messages` | `messages` | `contact_messages` | — | ✓ |
| 07 | Our Thoughts | `pages/OurThoughts.tsx` | none (static editorial) | — | — | — | ✗ |
| 08 | Privacy | `pages/PublicPages.tsx` | none (static) | — | — | — | ✗ |
| 09 | Careers landing | `pages/CareersPlatform.tsx` | `GET /jobs` | `jobs` | `jobs` | — | ✓ |
| 10 | Jobs list | `pages/CareersPlatform.tsx` | `GET /jobs` | `jobs` | `jobs` | — | ✓ |
| 11 | Job detail | `pages/CareersPlatform.tsx` | `GET /jobs/:id` | `jobs` | `jobs` | — | ✓ |
| 12 | Application wizard | `pages/CareersPlatform.tsx` | `POST /applications` | `applications` | `applications`, `jobs` | — | ✓ Applications |
| 13 | Candidate signup | `pages/CareersPlatform.tsx` | `GET /jobs/:id` | `jobs` | `jobs` | — | ✓ |
| 14/15 | Application status | `pages/CareersPlatform.tsx` + `careers/candidateTracker.ts` | `GET /applications/status/:ref` | `applications` | `applications`, `application_status_history` | — | ✓ |
| 16 | Careers FAQ | `pages/CareersPlatform.tsx` | none (static) | — | — | — | ✗ |
| 17 | Life at Astron | `pages/CareersPlatform.tsx` | none (static) | — | — | — | ✗ |
| 18 | Job detail (legacy) | `pages/PublicPages.tsx` | `GET /jobs/:id` | `jobs` | `jobs` | — | ✓ |
| 19 | Sign in | `pages/UserAuth.tsx` | `POST /auth/signin` | `auth` | `users`, `sessions` | — | ✗ |
| 20 | Sign up | `pages/UserAuth.tsx` | `POST /auth/signup` | `auth` | `users` | — | ✓ Users |
| 21 | Forgot password | `pages/UserAuth.tsx` | `POST /auth/reset-password` | `auth` | `users` | — | ✗ |
| 22 | Admin reset password | `pages/Admin.tsx` | `POST /admin/auth/reset-password` | `auth` | `users` | — | ✗ |
| 23 | Admin overview | `pages/Admin.tsx` | `GET /admin/log` + list endpoints | `log` | `audit_logs`, `jobs`, `applications`, `contact_messages` | ✓ admin | — |
| 24 | Admin jobs | `pages/admin/Jobs.tsx` | `GET /jobs`, `DELETE /admin/jobs/:id` | `jobs` | `jobs` | ✓ admin | — |
| 25 | Job editor | `pages/admin/Jobs.tsx` | `POST/PUT /admin/jobs` | `jobs` | `jobs` | ✓ admin | — |
| 26 | Applications | `pages/admin/Applications.tsx` | `GET /admin/applications` | `applications` | `applications`, `jobs` | ✓ admin | — |
| 27 | Application details | `pages/admin/Applications.tsx` | `PATCH /admin/applications/:id/status` | `applications` | `applications`, `application_status_history` | ✓ admin | — |
| 28 | Messages | `pages/admin/Messages.tsx` | `GET /admin/messages` | `messages` | `contact_messages` | ✓ admin | — |
| 29 | Message details | `pages/admin/Messages.tsx` | `PATCH .../read`, `POST .../reply` | `messages` | `contact_messages` | ✓ admin | — |
| 30 | Activities | `pages/admin/Activities.tsx` | `GET /activities`, `DELETE ...` | `activities` | `activities`, `activity_categories` | ✓ admin | — |
| 31 | Activity editor | `pages/admin/Activities.tsx` | `POST/PUT /admin/activities` | `activities` | `activities`, `activity_categories` | ✓ admin | — |
| 32 | Site content | `pages/admin/Settings.tsx` | `GET /settings`, `PUT /admin/settings` | `settings` | `site_settings` | ✓ admin | — |
| 33 | Users | `pages/admin/Settings.tsx` | `GET /admin/users`, `PATCH`, `DELETE` | `users` | `users`, `sessions` | ✓ admin | — |
| 34 | Subscribers | `pages/admin/Settings.tsx` | `GET /admin/subscribers`, `DELETE` | `subscribers` | `subscribers` | ✓ admin | — |

### Backend folder layout

```
server/
├── index.ts                     Express app + middleware
├── config/env.ts                DATABASE_URL, PORT, SESSION_TTL, pepper
├── db/
│   ├── pool.ts                  pg Pool
│   ├── query.ts                 query / tx helpers
│   ├── migrate.ts               migration runner
│   ├── migrations/              001_ … 00N_*.sql
│   └── seeds/                   dev seed (separate from migrations)
├── middleware/
│   ├── auth.ts                  requireAuth, requireAdmin
│   ├── validate.ts              Zod-free hand-rolled validator (no new dep)
│   └── error.ts                 404 + central error handler
└── modules/
    ├── auth/            auth.routes|controller|service|repository.ts
    ├── jobs/
    ├── applications/
    ├── messages/
    ├── activities/
    ├── users/
    ├── settings/
    ├── subscribers/
    └── log/
```

**Shared types live in `server/types.ts`** and the frontend imports them, so
`src/server/db.ts` can be deleted without breaking `src/redux/store.ts`.

---

## 6. Missing functionality (what has to be built)

| Gap | Impact |
|---|---|
| No HTTP server at all | Everything runs in the visitor's browser |
| No PostgreSQL connection | Nothing persists beyond one browser profile |
| FNV-1a instead of a real password hash | Passwords are effectively recoverable |
| Sessions are a forgeable `sessionStorage` flag | Anyone can become an admin via devtools |
| No server-side validation | `POST` bodies are trusted as-is |
| No server-side authorization | `requireAdmin()` is a client check |
| No transactions | Multi-step writes can half-apply |
| No migration system | Schema exists only as a `DB_VERSION` integer |
| No `vite.config.ts` | No `/api` dev proxy |
| No `.env` / `.gitignore` entry | No safe place for credentials |
| Admin `log` truncated at 100, memory-only | AdminOverview feed is lossy |
| `Activity.category` hardcoded | Not admin-configurable |
| `initialAdmin*` mock arrays | Dead code left in `src/data/adminData.ts` |
| `links` nested object | Needs flattening into three columns |
| LinkedIn client secret in the browser | Leaks a secret to every visitor |

---

## 7. Recommended implementation order

| Phase | Work | Blocked on |
|---|---|---|
| 1 | Audit | ✅ done |
| 2 | Architecture + this document | ✅ done |
| 3 | `.env`, `.gitignore`, `vite.config.ts` proxy, install `express pg bcryptjs cors`, `server/config`, `server/db/pool.ts` | credentials |
| 4 | Migrations `001`–`00N` (SQL) + migration runner + `schema_migrations` | credentials |
| 5 | Dev seed script (separate from migrations) | credentials |
| 6 | Middleware: `auth`, `validate`, `error` + server bootstrap | 4 |
| 7 | Modules page-by-page: `auth` → `users` → `jobs` → `applications` → `messages` → `activities` → `settings` → `subscribers` → `log` | 6 |
| 8 | Replace `localBaseQuery` in `src/server/client.ts` with `fetchBaseQuery`; delete `src/server/db.ts` + `src/server/api.ts`; re-home types; delete `src/data/adminData.ts` mocks | 7 |
| 9 | Candidate ApplicationStatus → real endpoint; retire `candidateTracker.ts` localStorage | 7 |
| 10 | Admin wiring; verify admin edits appear on public pages | 8 |
| 11 | End-to-end tests on all 34 routes; error/loading states | 9,10 |
| 12 | `docs/DATABASE.md`, `docs/API.md`, `docs/PAGE_BACKEND_MAP.md`, `docs/AUTHORIZATION.md` | 11 |

Each phase is independently verifiable. Nothing is written to the database until
Phase 4, and Phases 8–10 keep the existing RTK Query hooks unchanged, so the UI
does not regress while the transport is swapped.

---

## 8. Open questions

1. **PostgreSQL credentials** — blocking Phase 3. See the question below.
2. **Resume files** — the wizard only keeps a filename and the admin cannot open
   the PDF. Options: (a) keep as-is, filename only; (b) add real upload storage
   (multipart + disk or object storage). Your call; not assumed.
3. **LinkedIn client secret** — currently `VITE_LINKEDIN_CLIENT_SECRET` in the
   browser. Recommended: move the token exchange server-side. Flagged, not yet
   changed.
4. **Admin sign-up** — `POST /admin/auth/signup` is public today, meaning anyone
   can self-register as an administrator. Recommended: gate it behind an existing
   admin, or a one-time bootstrap token. Flagged, not yet changed.






`server/` before the file is removed.
