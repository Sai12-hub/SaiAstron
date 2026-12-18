# DATABASE.md — PostgreSQL schema

The single source of truth. Every table lives in the `public` schema of the
`astron_dev` database (local dev cluster, `.pgdata/`, started with
`npm run db:start`). The schema is created **only** by versioned SQL
migrations in `server/db/migrations/` — never by the server at boot.

| Table | Backs (pages) | Rows (dev seed) |
|---|---|---|
| `users` | `/user/sign-up`, `/user/sign-in`, `/admin/users` | admin + smoke users |
| `sessions` | every `requireAdmin` / portal check | — |
| `jobs` | `/careers*`, admin jobs | 7 |
| `applications` | `/careers/apply/:id`, status page, admin pipeline | 4 |
| `application_status_history` | admin pipeline history | 0 |
| `contact_messages` | `/contact`, `/apply`, `/our-thoughts` inquiry, admin inbox | 3 |
| `activity_categories` | activities dropdowns + admin sections | 5 |
| `activities` | `/activities`, admin activities | 6 |
| `subscribers` | footer newsletter, `/admin/subscribers` (via Settings) | 0 |
| `site_settings` | Home/About/Services/Contact content, `/admin/site-content` | 5 |
| `audit_logs` | admin activity feed (`GET /api/admin/log`) | grows with use |
| `schema_migrations` | migration bookkeeping | 11 |

## Entity diagram

```text
users 1──┐
         ├── sessions (user_id → users.id, ON DELETE CASCADE)
         ├── audit_logs (actor_user_id → users.id, ON DELETE SET NULL)
         └── site_settings.updated_by → users.id (ON DELETE SET NULL)

jobs 1──* applications (job_id → jobs.id, ON DELETE SET NULL)
                          + job_title_snapshot keeps the role name
applications 1──* application_status_history (application_id → applications.id, ON DELETE CASCADE)

activity_categories 1──* activities (category_id, ON DELETE RESTRICT)

contact_messages      (standalone)
subscribers           (standalone)
site_settings         (one row per group key)
```

- **One-to-one:** settings group → `site_settings` row (key = group name).
- **One-to-many:** job → applications; application → status history; category → activities; user → sessions (+ audit rows).
- No many-to-many relationships exist today.

## Constraints & indexes

- `users.email` unique (`citext`); `role ∈ {user, admin}`; `status ∈ {Active, Suspended}`.
- `sessions.portal ∈ {user, admin}`; token is the PK.
- `jobs.status ∈ {Published, Draft}`; length checks on title/location/team/description.
- `applications.reference` unique; `status ∈ {New, Review, Shortlisted, Rejected}`;
  `ats_score ∈ 0..100`.
- `contact_messages.source ∈ {contact, inquiry}`; `status ∈ {Unread, Read}`;
  message body ≥ 15 characters.
- `activities.status ∈ {Upcoming, Draft, Completed}`; category FK is
  `ON DELETE RESTRICT` so deleting a category never silently deletes records.
- `site_settings.key` PK; `subscribers.email` unique.
- Indexes: role/status, usernames, job status/team/title/skills (GIN),
  applications status/job/email/date, message status/email, activity
  status-date/category, sessions expiry, `subscribed_on`.
- Every table carries `created_at` (+ `updated_at` where rows change).

## Migrations

`001_extensions` → `011_seed_activity_categories` (full list in
`server/db/migrations/`). Each runs in its own transaction and is recorded
in `schema_migrations`. Commands:

```text
npm run db:migrate   # apply pending
npm run db:reset     # DROP + re-apply everything (dev only — destroys data)
npm run db:seed      # idempotent DEV content (never production data)
npm run db:status    # version, migration state, row counts
```
