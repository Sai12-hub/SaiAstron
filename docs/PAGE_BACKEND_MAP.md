# PAGE_BACKEND_MAP.md — Page → API → Backend → PostgreSQL

Read this to answer *"which backend/database code belongs to which frontend
page?"* without searching the codebase. Shared contract: `server/types.ts`.
Frontend transport: `src/server/client.ts` (RTK Query over `fetch`).
Identity cache (display only): `src/server/session.ts`.

| Page | Frontend | API | Backend module | PostgreSQL tables | Admin manages? |
|---|---|---|---|---|---|
| User sign-in / sign-up / forgot password (`/user/*`) | `src/pages/UserAuth.tsx` | `POST /api/auth/signup|signin`, `/auth/reset-password`, `GET/POST /auth/me|signout` | `server/modules/auth/` | `users`, `sessions`, `audit_logs` | users list |
| Admin sign-in / sign-up / reset (`/admin`) | `src/pages/Admin.tsx` | `POST /api/admin/auth/*` | `server/modules/auth/` | `users`, `sessions`, `audit_logs` | — |
| Admin overview (stats, attention, feed) | `src/pages/Admin.tsx` | `GET /api/jobs`, `/api/admin/{applications,messages,log}` | jobs, applications, messages, log | `jobs`, `applications`, `contact_messages`, `audit_logs` | — (read-only) |
| Admin jobs list + add/edit | `src/pages/admin/Jobs.tsx` | `GET /api/jobs` (drafts via cookie), `POST/PUT/DELETE /api/admin/jobs[/:id]` | `server/modules/jobs/` | `jobs` | yes |
| Admin applications + detail | `src/pages/admin/Applications.tsx` | `GET /api/admin/applications[/:id|/:id/history]`, `PATCH …/status`, `DELETE …/:id` | `server/modules/applications/` | `applications`, `application_status_history`, `jobs` (join) | yes |
| Admin messages + detail/reply | `src/pages/admin/Messages.tsx` | `GET /api/admin/messages[/:id]`, `PATCH …/read`, `POST …/reply`, `DELETE …/:id` | `server/modules/messages/` | `contact_messages` | yes |
| Admin activities + add/edit | `src/pages/admin/Activities.tsx` | `GET /api/activities`, `GET /api/activity-categories`, `POST/PUT/DELETE /api/admin/activities[/:id]` | `server/modules/activities/` | `activities`, `activity_categories` | yes (+ categories) |
| Admin site content + users + subscribers | `src/pages/admin/Settings.tsx` | `GET+PUT /api[/admin]/settings`, `GET/PATCH/DELETE /api/admin/users[/:id]`, `GET /api/admin/subscribers` | settings, users, subscribers | `site_settings`, `users`, `subscribers` | yes |
| Home (counters, newsletter) | `src/pages/HomeLanding.tsx` | `GET /api/settings`, `POST /api/subscribers` | settings, subscribers | `site_settings`, `subscribers` | via site content |
| Public pages (about, services, activities, contact) | `src/pages/PublicPages.tsx` | `GET /api/{jobs,activities,settings}`, `POST /api/messages` | jobs, activities, settings, messages | all matched above | via site content |
| Contact / inquiry (`/our-thoughts`, apply intro) | `src/pages/OurThoughts.tsx`, `Apply` in PublicPages | `POST /api/messages` (`source: inquiry\|contact`) | messages | `contact_messages` | inbox |
| Careers hub, roles, role detail | `src/pages/CareersPlatform.tsx` | `GET /api/jobs[/:id]` | jobs | `jobs` | via jobs |
| Candidate sign-up/sign-in | `CandidateSignup` in CareersPlatform | `POST /api/auth/signup|signin` | auth | `users`, `sessions` | users list |
| Application wizard | `ApplicationWizard` in CareersPlatform | `POST /api/applications` | applications | `applications`, `jobs` (FK) | pipeline |
| Application status tracker | `ApplicationStatus` in CareersPlatform | `GET /api/applications/status/:reference` | applications | `applications`, `application_status_history` | pipeline drives it |

Flow on every row:

```text
Frontend page → RTK hook (src/server/client.ts) → fetch /api/* → Express
route → controller → service → repository → PostgreSQL → JSON →
RTK cache → UI. Admin and public pages share the same endpoints and tables:
one source of truth, no duplicate mock data anywhere.
```
