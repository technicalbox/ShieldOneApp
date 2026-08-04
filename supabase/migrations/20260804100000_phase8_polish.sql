-- 1. Flag Overrides Table (for Admin Interface)
CREATE TABLE IF NOT EXISTS public.flag_overrides (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  entity_type text NOT NULL,
  entity_value text NOT NULL,
  normalized_value text NOT NULL UNIQUE,
  override_status text NOT NULL CHECK (override_status IN ('safe', 'malicious')),
  reason text,
  created_by uuid REFERENCES auth.users(id),
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- RLS for flag overrides (Only admins can manage, for MVP we'll allow authenticated users to read)
ALTER TABLE public.flag_overrides ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read flag overrides" ON public.flag_overrides
  FOR SELECT USING (true);

-- For MVP, allow any authenticated user to create/update overrides (in production, restrict to admins)
CREATE POLICY "Authenticated users can manage overrides" ON public.flag_overrides
  FOR ALL USING (auth.role() = 'authenticated');

-- 2. Seed some dark pattern patterns into threat_entities for demo purposes
INSERT INTO public.threat_entities (entity_type, entity_value, normalized_value, risk_score, scan_count)
VALUES 
  ('domain', 'amazon-support-refund.com', 'amazon-support-refund.com', 95, 0),
  ('domain', 'netflix-billing-update-urgent.net', 'netflix-billing-update-urgent.net', 95, 0),
  ('domain', 'paypal-secure-login-verify.com', 'paypal-secure-login-verify.com', 90, 0),
  ('domain', 'dhl-delivery-missed.info', 'dhl-delivery-missed.info', 85, 0),
  ('phone', '+1-800-123-4567', '+18001234567', 75, 0)
ON CONFLICT (normalized_value) DO NOTHING;

-- 3. Strict RLS Policies for threat_intelligence
-- Already defined mostly in phase 5, but we enforce read-only for anonymous users
CREATE POLICY "Anonymous users can read threat_entities" ON public.threat_entities
  FOR SELECT USING (true);

CREATE POLICY "Anonymous users can read verified threat_reports" ON public.threat_reports
  FOR SELECT USING (status = 'verified');
