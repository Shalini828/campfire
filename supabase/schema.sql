-- Campfire database schema

CREATE TABLE IF NOT EXISTS public.campfire_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL,
  name text NOT NULL,
  last_done date,
  session_hash text
);

ALTER TABLE public.campfire_members
ADD COLUMN IF NOT EXISTS session_hash text;

CREATE UNIQUE INDEX IF NOT EXISTS campfire_session_hash_idx
ON public.campfire_members(session_hash)
WHERE session_hash IS NOT NULL;

CREATE INDEX IF NOT EXISTS campfire_members_code_idx
ON public.campfire_members(code);

CREATE TABLE IF NOT EXISTS public.campfire_cheers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_id uuid NOT NULL REFERENCES public.campfire_members(id),
  code text NOT NULL,
  message text NOT NULL CHECK (
    message IN (
      'Nice work!',
      'Take your time!',
      'We are in this together!',
      'Enjoy your rest!'
    )
  ),
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.campfire_rate_limits (
  scope text NOT NULL,
  subject text NOT NULL,
  window_start bigint NOT NULL,
  hits integer NOT NULL DEFAULT 1,
  PRIMARY KEY (scope, subject, window_start)
);

-- Database security

ALTER TABLE public.campfire_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campfire_cheers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campfire_rate_limits ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.campfire_members
FROM anon, authenticated;

REVOKE ALL ON TABLE public.campfire_cheers
FROM anon, authenticated;

REVOKE ALL ON TABLE public.campfire_rate_limits
FROM anon, authenticated;

GRANT SELECT, INSERT, UPDATE
ON public.campfire_members TO service_role;

GRANT SELECT, INSERT
ON public.campfire_cheers TO service_role;

GRANT SELECT, INSERT, UPDATE
ON public.campfire_rate_limits TO service_role;

-- Atomic rate limiting

CREATE OR REPLACE FUNCTION public.campfire_allow_request(
  p_scope text,
  p_subject text,
  p_window bigint,
  p_limit integer
)
RETURNS boolean
LANGUAGE plpgsql
SET search_path = ''
AS $$
DECLARE
  current_hits integer;
BEGIN
  INSERT INTO public.campfire_rate_limits AS limits
    (scope, subject, window_start, hits)
  VALUES
    (p_scope, p_subject, p_window, 1)
  ON CONFLICT (scope, subject, window_start)
  DO UPDATE SET hits = limits.hits + 1
  WHERE limits.hits < p_limit
  RETURNING hits INTO current_hits;

  RETURN current_hits IS NOT NULL;
END;
$$;

REVOKE ALL ON FUNCTION public.campfire_allow_request(
  text, text, bigint, integer
) FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.campfire_allow_request(
  text, text, bigint, integer
) TO service_role;


ALTER TABLE public.campfire_members
ADD COLUMN IF NOT EXISTS account_handle text,
ADD COLUMN IF NOT EXISTS password_hash text;

CREATE UNIQUE INDEX IF NOT EXISTS campfire_account_handle_idx
ON public.campfire_members (lower(account_handle))
WHERE account_handle IS NOT NULL;