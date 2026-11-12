# ShieldOne

**ShieldOne** is an AI-powered digital security scanner. It analyzes URLs, domains, images (QR codes/screenshots), and raw text to detect phishing, scams, and malware. It combines Google Gemini's advanced reasoning and OCR capabilities with deterministic OSINT providers (VirusTotal, SafeBrowsing) to deliver a comprehensive, human-readable threat verdict.

## Key Features

- **Real-Time Streaming**: Scan progress streams instantly to the UI via Server-Sent Events (SSE).
- **Multi-modal Analysis**: Scans text, extracts text from images (OCR), and analyzes URLs/Domains.
- **Provider Orchestration**: Integrates with VirusTotal, Google Safe Browsing, AbuseIPDB, and WHOIS APIs.
- **Human-Readable Verdicts**: Translates complex OSINT JSON into clear, actionable advice (Safe, Caution, Danger).
- **Threat Community**: Users can submit community reports and view threat analytics.

## Tech Stack

- **Frontend**: React 19, TanStack Start, TailwindCSS, Zustand
- **Deployment Target**: Vercel (Frontend), Firebase (Backend)
- **Database**: Firebase Firestore
- **Authentication**: Firebase Auth (Email/Password, Google OAuth)
- **AI**: Google Gen AI (Gemini 2.5 Flash for OCR, Gemini 2.5 Pro for Reasoning)
- **Backend Orchestration**: Firebase Cloud Functions (Gen 2)

## Getting Started

See [DEPLOYMENT.md](DEPLOYMENT.md) for local setup and deployment instructions.

## Documentation Overview

- [ARCHITECTURE.md](ARCHITECTURE.md) - System architecture and flow.
- [API.md](API.md) - Internal API endpoints and Cloud Functions.
- [DATABASE.md](DATABASE.md) - Firestore schema and indexes.
- [SECURITY.md](SECURITY.md) - Security rules, App Check, and threat modeling.
- [CONTRIBUTING.md](CONTRIBUTING.md) - Guidelines for adding new providers and features.
- [CHANGELOG.md](CHANGELOG.md) - Version history (v1.0.0).
