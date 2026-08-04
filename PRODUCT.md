# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack
React 19, TanStack Start (SSR/Vite), Zustand, TailwindCSS, Firebase (Auth/Firestore/Functions Gen 2)

## Users
Everyday internet users looking to verify suspicious links, emails, and files. Security analysts verifying threats.

## Product Purpose
ShieldOne is an AI-powered digital security companion that scans text, URLs, and domains to detect phishing, scams, and malware. It aims to provide accessible, instant, and highly accurate threat intelligence to keep users safe online.

## Positioning
Combines Google Gemini's advanced reasoning and OCR capabilities with deterministic OSINT providers (VirusTotal, SafeBrowsing) for a comprehensive, human-readable threat verdict.

## Operating Context
Users paste suspicious content (emails, text messages, URLs) directly into the app. The app streams real-time analysis stages back to the user to maintain engagement and transparency during the scan.

## Capabilities and Constraints
- Real-time SSE streaming for scan progress
- OCR for image-based threats (via Gemini 1.5 Flash)
- Multi-stage pipeline: Input -> Indicators -> Community Check -> Enrichment -> AI Reasoning -> Recommendation
- Firebase App Check enforcement

## Brand Commitments
- Name: ShieldOne
- Voice: Authoritative, reassuring, clear, jargon-free when addressing the user, technical only in the detailed findings.
- Aesthetic: Modern, secure, "glassmorphism", dark mode by default, vibrant trust/danger signal colors.

## Evidence on Hand
- Firebase Backend is deployed and fully functional.
- Threat Intelligence Registry supports VirusTotal, AbuseIPDB, SafeBrowsing, and API Ninjas (WHOIS).

## Product Principles
1. Transparency: Show the work (stages) so the user trusts the verdict.
2. Clarity: Translate technical OSINT data into human-readable advice.
3. Speed: Provide instant feedback while heavy AI processing occurs in the background.

## Accessibility & Inclusion
Ensure high contrast for threat indicators (Red/Green/Yellow). Ensure screen readers can parse the streaming text.
