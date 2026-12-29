-- WIJHA — Drop the shared live demo schema.
--
-- The interactive demo has been removed from the application. This migration
-- removes ONLY the demo_* objects created by
-- 20261222090000_shared_live_demo_schema.sql. It does not touch any production
-- table. It is intentionally NOT run automatically — apply it manually once you
-- have confirmed no environment still depends on the demo data.
--
-- Safe to run multiple times (idempotent: IF EXISTS everywhere).

BEGIN;

-- Server-only helper used by the demo API route handlers.
DROP FUNCTION IF EXISTS public.bump_demo_revision();

-- Remove demo_meta from the Realtime publication before dropping the table.
-- (DROP TABLE ... CASCADE would also detach it, but this keeps the publication
-- tidy even if the table drop is run separately.)
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
    IF EXISTS (
      SELECT 1 FROM pg_publication_tables
      WHERE pubname = 'supabase_realtime'
        AND schemaname = 'public'
        AND tablename = 'demo_meta'
    ) THEN
      ALTER PUBLICATION supabase_realtime DROP TABLE public.demo_meta;
    END IF;
  END IF;
END
$$;

-- Drop every demo table. CASCADE removes the RLS policies, indexes, unique
-- constraints and foreign keys that belong to these tables.
DROP TABLE IF EXISTS public.demo_activity_log CASCADE;
DROP TABLE IF EXISTS public.demo_goals CASCADE;
DROP TABLE IF EXISTS public.demo_career_recommendations CASCADE;
DROP TABLE IF EXISTS public.demo_careers CASCADE;
DROP TABLE IF EXISTS public.demo_interests CASCADE;
DROP TABLE IF EXISTS public.demo_school_results CASCADE;
DROP TABLE IF EXISTS public.demo_students CASCADE;
DROP TABLE IF EXISTS public.demo_schools CASCADE;
DROP TABLE IF EXISTS public.demo_users CASCADE;
DROP TABLE IF EXISTS public.demo_meta CASCADE;

COMMIT;
