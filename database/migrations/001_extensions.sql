-- ═══════════════════════════════════════════════════════════════
-- 001 — Extensions
-- citext gives case-insensitive email columns, so "User@x.com" and
-- "user@x.com" cannot both exist. Emails are the login identifier.
-- ═══════════════════════════════════════════════════════════════

CREATE EXTENSION IF NOT EXISTS citext;
