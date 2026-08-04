# Firestore Database Schema

ShieldOne uses a NoSQL document database (Firestore) with the following core collections:

## `users` (Collection)
- **Document ID**: `uid` (from Firebase Auth)
- **Subcollections**:
  - `scans`: Contains the user's scan history.

### `users/{uid}/scans/{scanId}`
```typescript
{
  user_id: string; // The owner's uid
  input_type: "text" | "url" | "domain" | "image";
  input_preview: string; // First 4000 chars of the input
  verdict: "safe" | "suspicious" | "fraud" | "unknown";
  confidence: "low" | "medium" | "high";
  summary: string; // AI generated summary
  recommendation: string[]; // Actionable steps
  limitations: string[]; // AI caveats
  reasoning: string; // Internal AI thought process
  stages: StageTrace[]; // The timeline of the scan execution
  model: string; // e.g. "gemini-1.5-pro"
  created_at: ISOString;
}
```
- **Subcollections**:
  - `findings`: Granular evidence points extracted from the scan.

#### `users/{uid}/scans/{scanId}/findings/{findingId}`
```typescript
{
  scan_id: string;
  finding_type: string; // e.g., "social_engineering", "malware"
  label: string;
  severity: "high" | "medium" | "low" | "info";
  evidence_span: string; // The exact quote from the text
  explanation: string;
  span_start: number | null;
  span_end: number | null;
}
```

## `threat_entities` (Collection)
Aggregated statistics for a specific IOC (Indicator of Compromise).
- **Document ID**: Normalized value (e.g., `example.com`, `192.168.1.1`)
```typescript
{
  entity_type: "url" | "domain" | "email" | "ip" | "phone" | "crypto" | "organization" | "person";
  entity_value: string;
  normalized_value: string;
  risk_score: number; // 0-100
  scan_count: number; // How many times users have scanned this
  first_seen: ISOString;
  last_seen: ISOString;
}
```

## `reports` (Collection)
Community submitted threat reports.
- **Document ID**: Auto-generated
```typescript
{
  user_id: string;
  entity_value: string;
  entity_type: string;
  report_type: "phishing" | "malware" | "scam" | "spam" | "safe";
  description: string;
  evidence: string; // Optional context
  status: "pending" | "verified" | "rejected";
  created_at: ISOString;
}
```

## `enrichment_cache` (Collection)
24-hour cache for OSINT provider responses.
- **Document ID**: `{providerId}_{normalizedValue}`
```typescript
{
  provider_id: string; // e.g., "virustotal"
  entity_value: string;
  result: any; // The provider-specific JSON response
  created_at: ISOString;
}
```

## Indexes (firestore.indexes.json)

Composite indexes are required for querying scans and entities effectively.
Ensure that `firestore.indexes.json` is deployed so that queries sorting by `created_at` or `risk_score` function correctly.
