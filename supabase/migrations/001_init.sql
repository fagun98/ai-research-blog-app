-- AI Démêlé Studio initial schema
-- editions, articles, tags, article_tags with search_vector + RLS

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS editions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  edition_date date NOT NULL UNIQUE,
  week_of date,
  title text NOT NULL,
  blurb text,
  lead_article_id uuid,
  published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS articles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  excerpt text,
  body_markdown text NOT NULL,
  cover_image_url text,
  author_name text NOT NULL DEFAULT 'AI Démêlé Studio',
  author_image_url text,
  source_url text,
  arxiv_id text UNIQUE,
  status text NOT NULL DEFAULT 'published'
    CHECK (status IN ('draft', 'published', 'archived')),
  is_top_pick boolean NOT NULL DEFAULT false,
  top_pick_rank int,
  top_picked_at timestamptz,
  edition_id uuid REFERENCES editions(id) ON DELETE SET NULL,
  published_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  search_vector tsvector GENERATED ALWAYS AS (
    setweight(to_tsvector('english', coalesce(title, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(excerpt, '')), 'B') ||
    setweight(to_tsvector('english', coalesce(body_markdown, '')), 'C')
  ) STORED
);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'editions_lead_article_id_fkey'
  ) THEN
    ALTER TABLE editions
      ADD CONSTRAINT editions_lead_article_id_fkey
      FOREIGN KEY (lead_article_id) REFERENCES articles(id) ON DELETE SET NULL;
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS tags (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  kind text NOT NULL DEFAULT 'topic' CHECK (kind IN ('topic', 'meta')),
  description text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS article_tags (
  article_id uuid NOT NULL REFERENCES articles(id) ON DELETE CASCADE,
  tag_id uuid NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
  PRIMARY KEY (article_id, tag_id)
);

CREATE INDEX IF NOT EXISTS articles_search_vector_idx ON articles USING GIN (search_vector);
CREATE INDEX IF NOT EXISTS articles_published_at_idx ON articles (published_at DESC);
CREATE INDEX IF NOT EXISTS articles_status_idx ON articles (status);
CREATE INDEX IF NOT EXISTS articles_is_top_pick_idx ON articles (is_top_pick) WHERE is_top_pick = true;
CREATE INDEX IF NOT EXISTS articles_arxiv_id_idx ON articles (arxiv_id);
CREATE INDEX IF NOT EXISTS articles_edition_id_idx ON articles (edition_id);
CREATE INDEX IF NOT EXISTS tags_kind_idx ON tags (kind);
CREATE INDEX IF NOT EXISTS article_tags_tag_id_idx ON article_tags (tag_id);

CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS articles_set_updated_at ON articles;
CREATE TRIGGER articles_set_updated_at
  BEFORE UPDATE ON articles
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS editions_set_updated_at ON editions;
CREATE TRIGGER editions_set_updated_at
  BEFORE UPDATE ON editions
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

ALTER TABLE articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE editions ENABLE ROW LEVEL SECURITY;
ALTER TABLE tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE article_tags ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS articles_public_read ON articles;
CREATE POLICY articles_public_read ON articles
  FOR SELECT TO anon, authenticated
  USING (status = 'published');

DROP POLICY IF EXISTS editions_public_read ON editions;
CREATE POLICY editions_public_read ON editions
  FOR SELECT TO anon, authenticated
  USING (published = true);

DROP POLICY IF EXISTS tags_public_read ON tags;
CREATE POLICY tags_public_read ON tags
  FOR SELECT TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS article_tags_public_read ON article_tags;
CREATE POLICY article_tags_public_read ON article_tags
  FOR SELECT TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1 FROM articles a
      WHERE a.id = article_tags.article_id AND a.status = 'published'
    )
  );
