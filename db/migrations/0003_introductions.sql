-- Introductions: a private page for a business you haven't spoken to yet, and who opened it.
CREATE TABLE IF NOT EXISTS introductions (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business    text NOT NULL DEFAULT '',
  slug        text NOT NULL,
  token       text NOT NULL UNIQUE,
  content     jsonb NOT NULL,
  sent_at     timestamptz,
  proposal_id uuid REFERENCES proposals(id) ON DELETE SET NULL,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS introduction_views (
  id              bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  introduction_id uuid NOT NULL REFERENCES introductions(id) ON DELETE CASCADE,
  viewed_at       timestamptz NOT NULL DEFAULT now(),
  ip_hash         text,
  user_agent      text
);
CREATE INDEX IF NOT EXISTS introduction_views_idx ON introduction_views (introduction_id, viewed_at DESC);
