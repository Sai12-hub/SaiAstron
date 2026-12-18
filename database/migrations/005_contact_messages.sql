-- ═══════════════════════════════════════════════════════════════
-- 005 — Contact messages
-- Backs: /contact, /apply, /admin/contact-messages,
--        /admin/contact-messages/:id.
-- ═══════════════════════════════════════════════════════════════

CREATE TABLE contact_messages (
  id          bigserial   PRIMARY KEY,
  name        text        NOT NULL,
  email       citext      NOT NULL,
  phone       text        NOT NULL DEFAULT '',
  company     text,
  subject     text        NOT NULL,
  message     text        NOT NULL,
  topic       text,
  source      text        NOT NULL,
  status      text        NOT NULL DEFAULT 'Unread',

  reply       text,
  replied_on  date,

  received_on date        NOT NULL DEFAULT CURRENT_DATE,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT contact_messages_source_check CHECK (source IN ('contact', 'inquiry')),
  CONSTRAINT contact_messages_status_check CHECK (status IN ('Unread', 'Read')),
  CONSTRAINT contact_messages_name_len    CHECK (char_length(btrim(name)) >= 2),
  CONSTRAINT contact_messages_email_shape CHECK (position('@' IN email) > 1),
  CONSTRAINT contact_messages_subject_len CHECK (char_length(btrim(subject)) >= 3),
  CONSTRAINT contact_messages_body_len    CHECK (char_length(btrim(message)) >= 15)
);

-- The admin inbox filters by status and sorts by newest first.
CREATE INDEX contact_messages_status_idx ON contact_messages (status, received_on DESC);
CREATE INDEX contact_messages_email_idx  ON contact_messages (email);
