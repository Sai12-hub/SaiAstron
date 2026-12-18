-- ═══════════════════════════════════════════════════════════════
-- 003 — Jobs
-- Backs: /careers, /careers/jobs, /careers/jobs/:id, /careers/:id,
--        /careers/apply/:id, /careers/signup/:id and every admin job screen.
-- ═══════════════════════════════════════════════════════════════

CREATE TABLE jobs (
  id               bigserial   PRIMARY KEY,
  title            text        NOT NULL,
  location         text        NOT NULL,
  type             text        NOT NULL,
  team             text        NOT NULL,
  description      text        NOT NULL,
  full_description text,
  salary           text,
  experience       text,
  experience_level text,
  work_mode        text,
  posted_at        text,
  image            text,
  why_matters      text,
  hiring_process   text,
  status           text        NOT NULL DEFAULT 'Draft',

  -- The five ordered string lists the job editor captures. They are plain
  -- ordered strings with no attributes and no identity of their own, so they
  -- are arrays rather than five near-identical child tables.
  skills           text[]      NOT NULL DEFAULT '{}',
  qualifications   text[]      NOT NULL DEFAULT '{}',
  responsibilities text[]      NOT NULL DEFAULT '{}',
  requirements     text[]      NOT NULL DEFAULT '{}',
  benefits         text[]      NOT NULL DEFAULT '{}',

  created_at       timestamptz NOT NULL DEFAULT now(),
  updated_at       timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT jobs_status_check CHECK (status IN ('Published', 'Draft')),
  CONSTRAINT jobs_title_len    CHECK (char_length(btrim(title)) BETWEEN 3 AND 120),
  CONSTRAINT jobs_location_len CHECK (char_length(btrim(location)) >= 2),
  CONSTRAINT jobs_team_len     CHECK (char_length(btrim(team)) >= 2),
  CONSTRAINT jobs_desc_len     CHECK (char_length(btrim(description)) >= 10)
);

-- posted_at is deliberately `text`: the admin editor stores a human string such
-- as "25 Aug 2026" and the public pages print it verbatim.

CREATE INDEX jobs_status_idx     ON jobs (status);
CREATE INDEX jobs_created_at_idx ON jobs (created_at DESC);
CREATE INDEX jobs_team_idx       ON jobs (team);
CREATE INDEX jobs_title_lower_idx ON jobs (lower(title));
-- Supports "search jobs" without a full sequential scan on the arrays.
CREATE INDEX jobs_skills_gin_idx ON jobs USING gin (skills);
