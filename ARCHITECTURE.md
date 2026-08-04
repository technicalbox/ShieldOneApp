# ShieldOne Architecture

## System Overview

ShieldOne is a full-stack digital security scanner built on a decoupled architecture. 
It uses Vercel for fast, globally distributed frontend delivery, and Firebase (Google Cloud Platform) for secure backend orchestration, database, and authentication.

## 1. Frontend (Vercel + TanStack Start)

- **Framework**: React 19 + TanStack Start.
- **Styling**: TailwindCSS v4 with Oklch color tokens.
- **State**: Zustand (global state) + TanStack Query (server state).
- **Hosting**: Vercel (Edge network).
- **API Proxy**: TanStack Start API routes (e.g., `/api/scan/stream`) are used to proxy requests to Cloud Functions to bypass CORS and hide exact backend URLs.

## 2. Backend (Firebase Cloud Functions Gen 2)

- **Orchestrator (`scanStream`)**: An HTTP Cloud Function that receives scan requests and streams Server-Sent Events (SSE) back to the client.
- **Pipeline Stages**:
  1. **Input**: Normalizes URLs and text.
  2. **OCR**: If an image is provided, calls Gemini 1.5 Flash to extract text.
  3. **Indicators**: Extracts raw indicators (IPs, URLs, emails) using regex.
  4. **Community**: Queries Firestore for existing community reports.
  5. **Enrichment**: Queries the `ProviderRegistry` for OSINT data.
  6. **AI Reasoning**: Sends all collected context to Gemini 1.5 Pro to determine the final verdict.
  7. **Recommendation**: Generates actionable next steps based on the reasoning.

## 3. Database (Firestore)

- **Collections**:
  - `users/{uid}/scans/{scanId}`: Stores private scan history.
  - `threat_entities/{entity}`: Aggregated threat data for domains/IPs/URLs.
  - `reports/{reportId}`: Community-submitted threat reports.
  - `enrichment_cache/{provider_value}`: 24-hour cache for external API calls to save costs.

## 4. Security & Authentication

- **Auth**: Firebase Authentication (Client-side JWTs).
- **App Check**: Enforced on all Cloud Functions using ReCaptchaV3.
- **Rules**: Firestore Security Rules ensure users only read/write their own scans.

## 5. Third-Party Integrations

The `ProviderRegistry` manages concurrent fetch requests to external OSINT APIs. It uses `Promise.race` to enforce a 5-second timeout, ensuring no single provider can halt the scan pipeline.

- VirusTotal (URLs, Domains, IPs)
- Google Safe Browsing (URLs)
- AbuseIPDB (IPs)
- API Ninjas WHOIS (Domains)
