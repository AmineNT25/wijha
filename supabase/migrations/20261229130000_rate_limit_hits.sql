-- WIJHA — Per-user rate-limit event log.
--
-- Backs the cross-instance rate limiter (backend/rate_limit.py): one row per
-- limited action (chat, report upload) per user. Kept in the shared database
-- so the limit holds across every backend instance.
--
-- Apply manually (not run automatically). Safe to run multiple times.

CREATE TABLE IF NOT EXISTS public.rate_limit_hits (
  id BIGSERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  action VARCHAR(40) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS ix_rate_limit_user_action_time
  ON public.rate_limit_hits (user_id, action, created_at);

-- Optional housekeeping: periodically delete rows older than the longest
-- window, e.g.:
--   DELETE FROM public.rate_limit_hits WHERE created_at < NOW() - INTERVAL '1 day';
