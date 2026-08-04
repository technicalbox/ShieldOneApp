-- Community Reports
CREATE TABLE public.threat_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  scam_type TEXT NOT NULL,              -- 'phishing', 'impersonation', 'advance_fee', etc.
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  evidence_urls TEXT[] DEFAULT '{}',
  phone_numbers TEXT[] DEFAULT '{}',
  email_addresses TEXT[] DEFAULT '{}',
  bank_accounts TEXT[] DEFAULT '{}',
  upi_ids TEXT[] DEFAULT '{}',
  urls TEXT[] DEFAULT '{}',
  region TEXT,                          -- 'IN', 'US', etc.
  language TEXT DEFAULT 'en',
  status TEXT NOT NULL DEFAULT 'pending', -- pending | verified | rejected | duplicate
  verified_by UUID REFERENCES auth.users(id),
  verified_at TIMESTAMPTZ,
  upvotes INTEGER NOT NULL DEFAULT 0,
  downvotes INTEGER NOT NULL DEFAULT 0,
  linked_scan_id UUID REFERENCES public.scans(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Report votes (one per user per report)
CREATE TABLE public.report_votes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  report_id UUID NOT NULL REFERENCES public.threat_reports(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  vote_type TEXT NOT NULL CHECK (vote_type IN ('up', 'down')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (report_id, user_id)
);

-- Threat entities (the graph nodes)
CREATE TABLE public.threat_entities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type TEXT NOT NULL,            -- 'phone', 'url', 'domain', 'email', 'upi', 'bank_account', 'qr'
  entity_value TEXT NOT NULL,
  normalized_value TEXT NOT NULL,       -- lowercase, trimmed, standardized
  risk_score INTEGER DEFAULT 0 CHECK (risk_score >= 0 AND risk_score <= 100),
  first_seen TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_seen TIMESTAMPTZ NOT NULL DEFAULT now(),
  report_count INTEGER NOT NULL DEFAULT 0,
  scan_count INTEGER NOT NULL DEFAULT 0,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (entity_type, normalized_value)
);

-- Threat edges (the graph connections)
CREATE TABLE public.threat_edges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source_id UUID NOT NULL REFERENCES public.threat_entities(id) ON DELETE CASCADE,
  target_id UUID NOT NULL REFERENCES public.threat_entities(id) ON DELETE CASCADE,
  relationship TEXT NOT NULL,           -- 'used_with', 'redirects_to', 'hosted_on', 'linked_to'
  confidence INTEGER DEFAULT 50 CHECK (confidence >= 0 AND confidence <= 100),
  evidence_report_id UUID REFERENCES public.threat_reports(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (source_id, target_id, relationship)
);

-- External enrichment cache
CREATE TABLE public.enrichment_cache (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_id UUID NOT NULL REFERENCES public.threat_entities(id) ON DELETE CASCADE,
  provider TEXT NOT NULL,               -- 'virustotal', 'abuseipdb', 'whois', 'safebrowsing'
  result JSONB NOT NULL,
  fetched_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at TIMESTAMPTZ NOT NULL,
  UNIQUE (entity_id, provider)
);

-- Trending threats (materialized by trigger or cron)
CREATE TABLE public.trending_threats (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  scam_type TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  report_count INTEGER NOT NULL DEFAULT 0,
  affected_region TEXT,
  severity TEXT NOT NULL DEFAULT 'medium',
  active BOOLEAN NOT NULL DEFAULT true,
  first_reported TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_reported TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- RLS Policies

ALTER TABLE public.threat_reports ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read verified reports" ON public.threat_reports FOR SELECT USING (status = 'verified');
CREATE POLICY "Users can read own pending reports" ON public.threat_reports FOR SELECT USING (auth.uid() = reporter_id);
CREATE POLICY "Users can create reports" ON public.threat_reports FOR INSERT WITH CHECK (auth.uid() = reporter_id);
CREATE POLICY "Moderators can update reports" ON public.threat_reports FOR UPDATE USING (public.has_role(auth.uid(), 'moderator'));

ALTER TABLE public.report_votes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can read all votes" ON public.report_votes FOR SELECT USING (true);
CREATE POLICY "Users can insert own votes" ON public.report_votes FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own votes" ON public.report_votes FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own votes" ON public.report_votes FOR DELETE USING (auth.uid() = user_id);

ALTER TABLE public.threat_entities ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read threat entities" ON public.threat_entities FOR SELECT USING (true);

ALTER TABLE public.threat_edges ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read threat edges" ON public.threat_edges FOR SELECT USING (true);

ALTER TABLE public.enrichment_cache ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read enrichment cache" ON public.enrichment_cache FOR SELECT USING (true);

ALTER TABLE public.trending_threats ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read trending threats" ON public.trending_threats FOR SELECT USING (true);
