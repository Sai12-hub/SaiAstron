-- ═══════════════════════════════════════════════════════════════
-- 010 — Server-generated application reference codes

-- The candidate-facing status page looks applications up by reference
-- (ASTRON-APP-0007). Generating it in a column DEFAULT keeps it unique and
-- race-free with a single INSERT, instead of reading the highest existing id
-- in application code and hoping nothing else is inserting concurrently.
-- ═══════════════════════════════════════════════════════════════

CREATE SEQUENCE application_reference_seq START WITH 1;

ALTER TABLE applications
  ALTER COLUMN reference
  SET DEFAULT 'ASTRON-APP-' || lpad(nextval('application_reference_seq')::text, 4, '0');

-- Keep the sequence ahead of any reference already present.
SELECT setval(
  'application_reference_seq',
  COALESCE(
    (SELECT max(NULLIF(regexp_replace(reference, '\D', '', 'g'), '')::bigint)
       FROM applications
      WHERE reference ~ '^ASTRON-APP-[0-9]+$'),
    0
  ) + 1,
  false
);
