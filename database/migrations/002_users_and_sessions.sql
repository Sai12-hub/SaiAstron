-- ═══════════════════════════════════════════════════════════════
-- 002 — Users and sessions
-- Backs: /user/sign-up, /user/sign-in, /user/forgot-password,
--        /admin/reset-password, /admin/users, every requireAdmin check.
-- ═══════════════════════════════════════════════════════════════

CREATE TABLE users (
  id            bigserial   PRIMARY KEY,
  first_name    text        NOT NULL,
  middle_name   text,
  last_name     text        NOT NULL,
  username      text        NOT NULL,
  email         citext      NOT NULL,
  password_hash text        NOT NULL,
  role          text        NOT NULL DEFAULT 'user',
  status        text        NOT NULL DEFAULT 'Active',
  joined_on     date        NOT NULL DEFAULT CURRENT_DATE,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT users_email_unique   UNIQUE (email),
  CONSTRAINT users_role_check     CHECK (role IN ('user', 'admin')),
  CONSTRAINT users_status_check   CHECK (status IN ('Active', 'Suspended')),
  CONSTRAINT users_email_shape    CHECK (position('@' IN email) > 1),
  CONSTRAINT users_username_len   CHECK (char_length(btrim(username)) BETWEEN 2 AND 120),
  CONSTRAINT users_first_name_len CHECK (char_length(btrim(first_name)) >= 1),
  CONSTRAINT users_last_name_len  CHECK (char_length(btrim(last_name)) >= 1)
);

-- The three-name columns exist because /user/sign-up collects first, middle
-- and last name separately. The previous implementation concatenated them into
-- `username` and discarded the parts, which lost data.

-- Frequently filtered by the admin users table and by every role check.
CREATE INDEX users_role_status_idx ON users (role, status);
CREATE INDEX users_joined_on_idx   ON users (joined_on DESC);
CREATE INDEX users_username_idx    ON users (lower(username));


-- Sessions replace the previous sessionStorage/localStorage flag. The token IS
-- the primary key, so authorization is decided by a database lookup that the
-- browser cannot forge.
CREATE TABLE sessions (
  id           uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      bigint      NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  portal       text        NOT NULL,
  expires_at   timestamptz NOT NULL,
  created_at   timestamptz NOT NULL DEFAULT now(),
  last_seen_at timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT sessions_portal_check CHECK (portal IN ('user', 'admin'))
);

CREATE INDEX sessions_user_id_idx    ON sessions (user_id);
CREATE INDEX sessions_expires_at_idx ON sessions (expires_at);
