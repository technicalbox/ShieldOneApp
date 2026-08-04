export type AppRole = "user" | "moderator" | "admin";

export type ScanVerdict = "safe" | "suspicious" | "fraud" | "unknown";
export type ScanInputType = "text" | "url" | "image" | "qr" | "voice";
export type FindingSeverity = "info" | "low" | "medium" | "high" | "critical";

export type Profile = {
  id: string;
  display_name: string | null;
  avatar_url: string | null;
  locale: string | null;
  created_at: string;
  updated_at: string;
};

export type UserRole = {
  user_id: string;
  role: AppRole;
  created_at: string;
  updated_at: string;
};

export type Scan = {
  id: string;
  user_id: string;
  input_type: ScanInputType;
  verdict: ScanVerdict;
  confidence: number;
  created_at: string;
  updated_at: string;
};

export type ScanFinding = {
  id: string;
  scan_id: string;
  finding_type: string;
  severity: FindingSeverity;
  evidence_span: string | null;
  explanation: string;
  created_at: string;
  updated_at: string;
};

export type Notification = {
  id: string;
  user_id: string;
  title: string;
  body: string | null;
  read: boolean;
  created_at: string;
  updated_at: string;
};

export type AuditLog = {
  id: string;
  actor_id: string | null;
  action: string;
  target_type: string | null;
  target_id: string | null;
  metadata: Record<string, unknown> | null;
  created_at: string;
};
