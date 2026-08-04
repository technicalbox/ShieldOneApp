# Changelog

All notable changes to this project will be documented in this file.

## [v1.0.0] - 2026-08-04

### Added
- Complete migration away from Supabase/Lovable to a pure Firebase + Vercel architecture.
- Real-time Server-Sent Events (SSE) streaming architecture for the scan pipeline.
- Provider Registry pattern with `VirusTotal`, `Google SafeBrowsing`, `AbuseIPDB`, and `API Ninjas` integrations.
- Provider fallback and concurrent execution wrapper with a strict 5-second timeout enforcing pipeline resilience.
- Firebase App Check verification on Cloud Functions.
- Firestore Security Rules enforcing data isolation and least privilege access.
- `/api/health` endpoint for monitoring downstream dependencies (Firestore, OSINT APIs, Gemini).
- Standardized UI tokens (Oklch-based) using TailwindCSS v4.
- Comprehensive documentation suite (ARCHITECTURE.md, DEPLOYMENT.md, API.md, SECURITY.md, DATABASE.md, CONTRIBUTING.md).

### Changed
- UI styling polished for accessibility and readability.
- Build target shifted to Vercel edge functions instead of Cloudflare pages.

### Removed
- Supabase SDKs, API keys, and configurations.
- Lovable configurations.
