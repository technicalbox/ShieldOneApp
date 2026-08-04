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

CREATE INDEX IF NOT EXISTS scans_user_created_idx ON public.scans (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS scan_findings_scan_idx ON public.scan_findings (scan_id);