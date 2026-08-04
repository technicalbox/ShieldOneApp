ALTER TABLE public.scans
  ALTER COLUMN confidence TYPE numeric(5,2)
  USING (CASE WHEN confidence <= 1 THEN confidence * 100 ELSE confidence END);

ALTER TABLE public.scans
  ADD CONSTRAINT scans_confidence_range CHECK (confidence >= 0 AND confidence <= 100);