-- WIJHA Shared Live Demo Schema (isolated from production tables)
-- Safe to run multiple times (idempotent DDL + atomic reset RPC).

CREATE TABLE IF NOT EXISTS public.demo_meta (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  revision BIGINT NOT NULL DEFAULT 1,
  last_reset_at TIMESTAMPTZ,
  last_reset_by TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.demo_users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('student', 'parent', 'admin')),
  is_demo BOOLEAN NOT NULL DEFAULT TRUE CHECK (is_demo = TRUE),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.demo_schools (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  city TEXT NOT NULL,
  level_type TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.demo_students (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL UNIQUE REFERENCES public.demo_users(id) ON DELETE CASCADE,
  parent_user_id TEXT REFERENCES public.demo_users(id) ON DELETE SET NULL,
  school_id TEXT REFERENCES public.demo_schools(id) ON DELETE SET NULL,
  full_name TEXT NOT NULL,
  first_name TEXT NOT NULL,
  age INTEGER CHECK (age IS NULL OR (age >= 6 AND age <= 99)),
  school_level TEXT NOT NULL CHECK (school_level IN ('Primaire', 'Collège', 'Lycée', 'Université')),
  preferred_language TEXT NOT NULL DEFAULT 'fr' CHECK (preferred_language IN ('fr', 'en', 'ar')),
  profile_completion INTEGER NOT NULL DEFAULT 0 CHECK (profile_completion >= 0 AND profile_completion <= 100),
  is_demo BOOLEAN NOT NULL DEFAULT TRUE CHECK (is_demo = TRUE),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.demo_school_results (
  id TEXT PRIMARY KEY,
  student_id TEXT NOT NULL REFERENCES public.demo_students(id) ON DELETE CASCADE,
  subject TEXT NOT NULL,
  score DOUBLE PRECISION NOT NULL CHECK (score >= 0),
  max_score DOUBLE PRECISION NOT NULL DEFAULT 20 CHECK (max_score > 0),
  term TEXT NOT NULL,
  trend DOUBLE PRECISION NOT NULL DEFAULT 0,
  validated_by_parent BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_demo_student_subject_term UNIQUE (student_id, subject, term)
);

CREATE TABLE IF NOT EXISTS public.demo_interests (
  id TEXT PRIMARY KEY,
  student_id TEXT NOT NULL REFERENCES public.demo_students(id) ON DELETE CASCADE,
  category TEXT NOT NULL,
  score INTEGER NOT NULL CHECK (score >= 0 AND score <= 100),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_demo_student_interest UNIQUE (student_id, category)
);

CREATE TABLE IF NOT EXISTS public.demo_careers (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL,
  title TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL,
  initials TEXT NOT NULL,
  study_years INTEGER NOT NULL DEFAULT 5 CHECK (study_years >= 0 AND study_years <= 12),
  description TEXT NOT NULL,
  long_description TEXT NOT NULL,
  color TEXT NOT NULL DEFAULT '#10285F',
  min_average_recommended DOUBLE PRECISION NOT NULL DEFAULT 10,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.demo_career_recommendations (
  id TEXT PRIMARY KEY,
  student_id TEXT NOT NULL REFERENCES public.demo_students(id) ON DELETE CASCADE,
  career_id TEXT NOT NULL REFERENCES public.demo_careers(id) ON DELETE CASCADE,
  is_discovered BOOLEAN NOT NULL DEFAULT TRUE,
  is_favorite BOOLEAN NOT NULL DEFAULT FALSE,
  match_score INTEGER NOT NULL DEFAULT 0 CHECK (match_score >= 0 AND match_score <= 100),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_demo_student_career UNIQUE (student_id, career_id)
);

CREATE TABLE IF NOT EXISTS public.demo_goals (
  id TEXT PRIMARY KEY,
  student_id TEXT NOT NULL REFERENCES public.demo_students(id) ON DELETE CASCADE,
  title_fr TEXT NOT NULL,
  title_en TEXT NOT NULL,
  title_ar TEXT NOT NULL,
  progress INTEGER NOT NULL DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
  completed_month TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.demo_activity_log (
  id TEXT PRIMARY KEY,
  actor_name TEXT NOT NULL,
  actor_role TEXT NOT NULL CHECK (actor_role IN ('student', 'parent', 'admin', 'system')),
  action TEXT NOT NULL CHECK (action IN ('created', 'updated', 'deleted', 'reset')),
  entity_type TEXT NOT NULL CHECK (entity_type IN ('student', 'school', 'subject', 'interest', 'career', 'recommendation', 'goal', 'dataset')),
  entity_label TEXT NOT NULL,
  client_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS ix_demo_students_school_id ON public.demo_students(school_id);
CREATE INDEX IF NOT EXISTS ix_demo_results_student_id ON public.demo_school_results(student_id);
CREATE INDEX IF NOT EXISTS ix_demo_interests_student_id ON public.demo_interests(student_id);
CREATE INDEX IF NOT EXISTS ix_demo_recs_student_id ON public.demo_career_recommendations(student_id);
CREATE INDEX IF NOT EXISTS ix_demo_recs_career_id ON public.demo_career_recommendations(career_id);
CREATE INDEX IF NOT EXISTS ix_demo_goals_student_id ON public.demo_goals(student_id);
CREATE INDEX IF NOT EXISTS ix_demo_activity_created_at ON public.demo_activity_log(created_at DESC);

-- Seed the singleton metadata row.
INSERT INTO public.demo_meta (id, revision, updated_at)
VALUES (1, 1, NOW())
ON CONFLICT (id) DO NOTHING;

-- Enable Row Level Security on every demo table.
-- Writes go exclusively through Next.js server Route Handlers using SUPABASE_SERVICE_ROLE_KEY.
-- Anonymous clients can ONLY subscribe to revision ticks on demo_meta (no PII or write access).
ALTER TABLE public.demo_meta ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.demo_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.demo_schools ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.demo_students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.demo_school_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.demo_interests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.demo_careers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.demo_career_recommendations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.demo_goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.demo_activity_log ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public read of demo revision tick" ON public.demo_meta;
CREATE POLICY "Allow public read of demo revision tick"
  ON public.demo_meta
  FOR SELECT
  TO anon, authenticated
  USING (true);

-- Explicitly deny direct browser writes via anon/authenticated roles (service_role bypasses RLS).
-- No INSERT/UPDATE/DELETE policies are defined on demo_* tables.

-- Add demo_meta to Supabase Realtime publication so connected visitors receive instant revision pings.
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
    IF NOT EXISTS (
      SELECT 1 FROM pg_publication_tables
      WHERE pubname = 'supabase_realtime'
        AND schemaname = 'public'
        AND tablename = 'demo_meta'
    ) THEN
      ALTER PUBLICATION supabase_realtime ADD TABLE public.demo_meta;
    END IF;
  END IF;
END
$$;

-- Atomic helper to increment demo_meta.revision from server API mutations.
CREATE OR REPLACE FUNCTION public.bump_demo_revision()
RETURNS BIGINT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  next_rev BIGINT;
BEGIN
  INSERT INTO public.demo_meta (id, revision, updated_at)
  VALUES (1, 1, NOW())
  ON CONFLICT (id) DO UPDATE
    SET revision = public.demo_meta.revision + 1,
        updated_at = NOW()
  RETURNING revision INTO next_rev;
  RETURN next_rev;
END;
$$;

REVOKE ALL ON FUNCTION public.bump_demo_revision() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.bump_demo_revision() TO service_role;
