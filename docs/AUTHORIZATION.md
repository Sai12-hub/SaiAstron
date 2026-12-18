# AUTHORIZATION.md — who can do what (enforced server-side)

Frontend hiding (`if (role === 'admin')`) is cosmetic. Every protected
route is guarded by `requireAdmin` / `requireAuth` in
`server/middleware/auth.ts`, resolved from the `sessions` table on **every
request** — a forged browser flag grants nothing.

| Area | Candidate (`user`) | Administrator (`admin`) |
|---|---|---|
| Public pages (home, about, services, activities, contact) | ✅ read | ✅ read |
| Careers: browse roles, apply, candidate sign-up/sign-in, own status lookup | ✅ | ✅ (same public endpoints) |
| Contact / inquiry forms, newsletter subscribe | ✅ | ✅ |
| Admin panel (`/admin*`): jobs, applications, messages, activities, categories, users, settings, subscribers, audit log | ❌ `401` no session · `403` candidate session | ✅ requires admin cookie |
| User management guards | — | cannot delete self; last active admin cannot be demoted/suspended/removed |

Sessions: httpOnly cookies (separate names per portal), TTL from
`SESSION_TTL_DAYS` (remember-me) or 1 day (session-only); password reset
deletes all of that user's sessions. Passwords are bcrypt hashes (10
rounds); sign-in errors never reveal whether an email is registered.
