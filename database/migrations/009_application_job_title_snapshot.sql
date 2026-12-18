-- ═══════════════════════════════════════════════════════════════
-- 009 — Application job-title snapshot

-- applications.job_id is ON DELETE SET NULL so a candidate's application
-- survives the job being removed. Without a snapshot the role name would
-- vanish with it and the admin list would render a blank job title.
--
-- The live title always wins (the repositories join jobs); this column is
-- only the fallback for applications whose job no longer exists.
-- ═══════════════════════════════════════════════════════════════

ALTER TABLE applications ADD COLUMN job_title_snapshot text;

-- Backfill from the jobs that still exist, so the column is meaningful for
-- any row created before this migration.
UPDATE applications a
   SET job_title_snapshot = j.title
  FROM jobs j
 WHERE a.job_id = j.id;

CREATE INDEX applications_job_title_snapshot_idx
  ON applications (lower(job_title_snapshot));
