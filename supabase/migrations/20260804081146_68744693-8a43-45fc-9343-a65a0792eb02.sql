-- function grants
REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.set_updated_at() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.has_role(UUID, public.app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(UUID, public.app_role) TO authenticated, service_role;

-- scanner columns
ALTER TABLE public.scans
  ADD COLUMN IF NOT EXISTS input_preview text,
  ADD COLUMN IF NOT EXISTS summary text,
  ADD COLUMN IF NOT EXISTS recommendation text[] NOT NULL DEFAULT '{}'::text[],
  ADD COLUMN IF NOT EXISTS limitations text[] NOT NULL DEFAULT '{}'::text[],
  ADD COLUMN IF NOT EXISTS reasoning jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS stages jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS model text;

ALTER TABLE public.scan_findings
  ADD COLUMN IF NOT EXISTS label text,
  ADD COLUMN IF NOT EXISTS span_start integer,
  ADD COLUMN IF NOT EXISTS span_end integer;

-- confidence stored 0-100
ALTER TABLE public.scans
  ALTER COLUMN confidence TYPE numeric(5,2)
  USING (CASE WHEN confidence <= 1 THEN confidence * 100 ELSE confidence END);

ALTER TABLE public.scans
  ADD CONSTRAINT scans_confidence_range CHECK (confidence >= 0 AND confidence <= 100);