-- ═══════════════════════════════════════════════════════════════
-- 004 — Applications and their status history
-- Backs: /careers/apply/:id, /careers/application-status,
--        /admin/applications, /admin/applications/:id.
-- ═══════════════════════════════════════════════════════════════

CREATE TABLE applications (
  id             bigserial   PRIMARY KEY,
  reference      text        NOT NULL,
  job_id         bigint      REFERENCES jobs (id) ON DELETE SET NULL,

  candidate_name text        NOT NULL,
  email          citext      NOT NULL,
  phone          text        NOT NULL,

  city           text,
  country        text,
  address_line1  text,
  address_line2  text,
  education      text,
  education_sub  text,
  work_style     text,
  interest       text,
  why_fit        text,
  note           text        NOT NULL DEFAULT '',

  resume_file    text        NOT NULL DEFAULT '',

  -- The wizard captured links as a nested object; stored flat here.
  github_url     text,
  linkedin_url   text,
  portfolio_url  text,

  ats_score      smallint,
  ats_verdict    text,
  referral_code  text,
  certifications text[]      NOT NULL DEFAULT '{}',

  status         text        NOT NULL DEFAULT 'New',
  applied_on     date        NOT NULL DEFAULT CURRENT_DATE,
  created_at     timestamptz NOT NULL DEFAULT now(),
  updated_at     timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT applications_reference_unique UNIQUE (reference),
  CONSTRAINT applications_status_check
    CHECK (status IN ('New', 'Review', 'Shortlisted', 'Rejected')),
  CONSTRAINT applications_ats_score_check
    CHECK (ats_score IS NULL OR ats_score BETWEEN 0 AND 100),
  CONSTRAINT applications_name_len  CHECK (char_length(btrim(candidate_name)) >= 2),
  CONSTRAINT applications_email_shape CHECK (position('@' IN email) > 1)
);

-- job_id is nullable with ON DELETE SET NULL because deleting a job must not
-- destroy the candidate's application record — that is the behaviour of the
-- previous implementation (deleteJob left applications intact).

CREATE INDEX applications_status_idx    ON applications (status, applied_on DESC);
CREATE INDEX applications_job_id_idx    ON applications (job_id);
CREATE INDEX applications_email_idx     ON applications (email);
CREATE INDEX applications_applied_on_idx ON applications (applied_on DESC);


CREATE TABLE application_status_history (
  id             bigserial   PRIMARY KEY,
  application_id bigint      NOT NULL REFERENCES applications (id) ON DELETE CASCADE,
  from_status    text,
  to_status      text        NOT NULL,
  changed_by     bigint      REFERENCES users (id) ON DELETE SET NULL,
  changed_at     timestamptz NOT NULL DEFAULT now()
);

-- Powers the candidate-facing "application status" timeline.
CREATE INDEX application_status_history_app_idx
  ON application_status_history (application_id, changed_at DESC);
