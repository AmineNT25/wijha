DO $$
BEGIN
  CREATE TYPE public.user_role AS ENUM ('CHILD', 'PARENT');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END
$$;

CREATE TABLE IF NOT EXISTS public.users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) NOT NULL UNIQUE,
  hashed_password VARCHAR(255) NOT NULL,
  role public.user_role NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  parental_consent BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS public.profiles (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL UNIQUE REFERENCES public.users(id) ON DELETE CASCADE,
  full_name VARCHAR(150) NOT NULL,
  age INTEGER,
  school_level VARCHAR(100),
  preferred_language VARCHAR(10) NOT NULL DEFAULT 'fr'
);

CREATE TABLE IF NOT EXISTS public.parent_child_links (
  id SERIAL PRIMARY KEY,
  parent_id INTEGER NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  child_id INTEGER NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  is_approved BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_parent_child_link UNIQUE (parent_id, child_id)
);

CREATE TABLE IF NOT EXISTS public.school_results (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  subject VARCHAR(100) NOT NULL,
  grade FLOAT NOT NULL,
  max_grade FLOAT NOT NULL DEFAULT 20.0,
  term VARCHAR(50) NOT NULL,
  validated_by_parent BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS public.user_interests (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  category VARCHAR(120) NOT NULL,
  score INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_user_interest_category UNIQUE (user_id, category)
);

CREATE TABLE IF NOT EXISTS public.careers (
  id SERIAL PRIMARY KEY,
  code VARCHAR(20) NOT NULL UNIQUE,
  title VARCHAR(150) NOT NULL,
  domain VARCHAR(120) NOT NULL,
  description TEXT,
  required_subjects VARCHAR(255),
  min_average_recommended FLOAT NOT NULL DEFAULT 10.0
);

CREATE TABLE IF NOT EXISTS public.user_career_interactions (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  career_id INTEGER NOT NULL REFERENCES public.careers(id) ON DELETE CASCADE,
  is_discovered BOOLEAN NOT NULL DEFAULT FALSE,
  is_favorite BOOLEAN NOT NULL DEFAULT FALSE,
  match_score FLOAT NOT NULL DEFAULT 0.0,
  updated_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_user_career UNIQUE (user_id, career_id)
);

CREATE TABLE IF NOT EXISTS public.assistant_messages (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  role VARCHAR(20) NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS public.supabase_user_map (
  supabase_user_id VARCHAR(36) PRIMARY KEY,
  user_id INTEGER NOT NULL UNIQUE REFERENCES public.users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS ix_users_id ON public.users(id);
CREATE INDEX IF NOT EXISTS ix_users_email ON public.users(email);
CREATE INDEX IF NOT EXISTS ix_profiles_id ON public.profiles(id);
CREATE INDEX IF NOT EXISTS ix_parent_child_links_id ON public.parent_child_links(id);
CREATE INDEX IF NOT EXISTS ix_school_results_id ON public.school_results(id);
CREATE INDEX IF NOT EXISTS ix_user_interests_id ON public.user_interests(id);
CREATE INDEX IF NOT EXISTS ix_user_interests_user_id ON public.user_interests(user_id);
CREATE INDEX IF NOT EXISTS ix_careers_id ON public.careers(id);
CREATE INDEX IF NOT EXISTS ix_careers_code ON public.careers(code);
CREATE INDEX IF NOT EXISTS ix_user_career_interactions_id
  ON public.user_career_interactions(id);
CREATE INDEX IF NOT EXISTS ix_user_career_interactions_user_id
  ON public.user_career_interactions(user_id);
CREATE INDEX IF NOT EXISTS ix_user_career_interactions_career_id
  ON public.user_career_interactions(career_id);
CREATE INDEX IF NOT EXISTS ix_assistant_messages_id ON public.assistant_messages(id);
CREATE INDEX IF NOT EXISTS ix_assistant_messages_user_id
  ON public.assistant_messages(user_id);
CREATE INDEX IF NOT EXISTS ix_supabase_user_map_user_id
  ON public.supabase_user_map(user_id);
