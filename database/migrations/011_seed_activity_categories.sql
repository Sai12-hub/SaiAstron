-- ═══════════════════════════════════════════════════════════════
-- 011 — Seed the activity categories
-- 006 promised "seeded with the five values the frontend already shipped"
-- but never inserted them, so the admin category dropdown and the public
-- activities page had nothing to show on a fresh database. Categories are
-- configuration (admin-editable afterwards), so seeding them here — once,
-- versioned — is correct; per-environment content belongs in db:seed.
-- ═══════════════════════════════════════════════════════════════

INSERT INTO activity_categories (name, slug, sort_order) VALUES
  ('Events',               'events',               10),
  ('Workshops',            'workshops',            20),
  ('Team Activities',      'team-activities',      30),
  ('CSR Activities',       'csr-activities',       40),
  ('Company Celebrations', 'company-celebrations', 50)
ON CONFLICT (name) DO NOTHING;
