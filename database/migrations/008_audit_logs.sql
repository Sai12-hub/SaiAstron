-- ═══════════════════════════════════════════════════════════════
-- 008 — Audit log
-- Backs: the recent-activity feed on /admin.
-- Replaces the previous in-memory array, which was capped at 100 entries
-- and lost on every page refresh.
-- ═══════════════════════════════════════════════════════════════

CREATE TABLE audit_logs (
  id            bigserial   PRIMARY KEY,
  actor         text        NOT NULL,
  actor_user_id bigint      REFERENCES users (id) ON DELETE SET NULL,
  action        text        NOT NULL,
  entity_type   text,
  entity_id     text,
  created_at    timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT audit_logs_action_len CHECK (char_length(btrim(action)) >= 3)
);

-- The admin feed is always "newest first, limited".
CREATE INDEX audit_logs_created_at_idx ON audit_logs (created_at DESC);
CREATE INDEX audit_logs_actor_idx      ON audit_logs (actor_user_id);
CREATE INDEX audit_logs_entity_idx     ON audit_logs (entity_type, entity_id);
