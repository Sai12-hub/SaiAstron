-- ═══════════════════════════════════════════════════════════════
-- 006 — Activity categories and activities
-- Backs: /activities, /admin/activities, /admin/activities/add|edit/:id.

-- Categories live in a table rather than a hardcoded TypeScript union so the
-- administrator can manage them. Seeded with the five values the frontend
-- already shipped, so nothing changes for the user.
-- ═══════════════════════════════════════════════════════════════

CREATE TABLE activity_categories (
  id         serial      PRIMARY KEY,
  name       text        NOT NULL,
  slug       text        NOT NULL,
  sort_order integer     NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT activity_categories_name_unique UNIQUE (name),
  CONSTRAINT activity_categories_slug_unique UNIQUE (slug),
  CONSTRAINT activity_categories_name_len    CHECK (char_length(btrim(name)) >= 2)
);

CREATE INDEX activity_categories_sort_idx ON activity_categories (sort_order, name);


CREATE TABLE activities (
  id            bigserial   PRIMARY KEY,
  title         text        NOT NULL,
  description   text        NOT NULL,
  activity_date date        NOT NULL,
  location      text        NOT NULL,
  image_name    text        NOT NULL DEFAULT 'activity-image.jpg',
  category_id   integer     NOT NULL REFERENCES activity_categories (id) ON DELETE RESTRICT,
  status        text        NOT NULL DEFAULT 'Draft',

  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT activities_status_check CHECK (status IN ('Upcoming', 'Draft', 'Completed')),
  CONSTRAINT activities_title_len    CHECK (char_length(btrim(title)) BETWEEN 3 AND 120),
  CONSTRAINT activities_desc_len     CHECK (char_length(btrim(description)) >= 10),
  CONSTRAINT activities_location_len CHECK (char_length(btrim(location)) >= 2)
);

-- RESTRICT (not CASCADE): deleting a category must never silently delete the
-- company's activity records. The admin must reassign them first.

CREATE INDEX activities_status_date_idx ON activities (status, activity_date DESC);
CREATE INDEX activities_category_idx    ON activities (category_id);
CREATE INDEX activities_date_idx        ON activities (activity_date DESC);
