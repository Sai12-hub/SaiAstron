-- ═══════════════════════════════════════════════════════════════
-- 007 — Subscribers and site settings
-- Backs: the footer newsletter form, /admin/subscribers,
--        /admin/site-content, and the counters / contact details shown
--        on Home, About, Services and Contact.
-- ═══════════════════════════════════════════════════════════════

CREATE TABLE subscribers (
  id            bigserial   PRIMARY KEY,
  email         citext      NOT NULL,
  subscribed_on date        NOT NULL DEFAULT CURRENT_DATE,
  created_at    timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT subscribers_email_unique UNIQUE (email),
  CONSTRAINT subscribers_email_shape  CHECK (position('@' IN email) > 1)
);

CREATE INDEX subscribers_subscribed_on_idx ON subscribers (subscribed_on DESC);


-- One row per settings group. The five groups map exactly to the five
-- sections the admin "Site content" screen edits. jsonb keeps heterogeneous
-- shapes (counter pairs, label/value details, string arrays) in one
-- single-source-of-truth table without a table per shape.
CREATE TABLE site_settings (
  key        text        PRIMARY KEY,
  value      jsonb       NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now(),
  updated_by bigint      REFERENCES users (id) ON DELETE SET NULL
);

-- Seed the five known setting groups so every read has something to return.
INSERT INTO site_settings (key, value) VALUES
  ('counters', '[]'::jsonb),
  ('contact_details', '[]'::jsonb),
  ('contact_topics', '[]'::jsonb),
  ('contact_meta', '{"email":"","phone":"","hours":"","address":""}'::jsonb),
  ('availability', '""'::jsonb);
