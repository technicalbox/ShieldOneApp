# ShieldOne API Reference

This document outlines the API surface for the ShieldOne application.

## Frontend Proxy Routes (TanStack Start)

These routes run on Vercel Edge functions and proxy requests securely to the Cloud Functions.

### `POST /api/scan/stream`
Initiates a multi-stage scan and returns a Server-Sent Events (SSE) stream.
- **Headers**: `Authorization: Bearer <Firebase_ID_Token>`
- **Body**: 
  ```json
  {
    "inputType": "text" | "url" | "image" | "qr",
    "text": "suspicious content...",
    "url": "https://example.com",
    "imageDataUrl": "data:image/jpeg;base64,..."
  }
  ```
- **Response**: `text/event-stream`

### `GET /api/health`
Checks the availability of the application and its downstream dependencies.
- **Response**: `200 OK` or `503 Service Unavailable`
  ```json
  {
    "status": "ok",
    "version": "1.0.0",
    "timestamp": "2026-08-04T12:00:00.000Z",
    "services": {
      "api": "up",
      "firestore": "up",
      "providers": "up",
      "gemini": "configured"
    }
  }
  ```

## Backend Cloud Functions

These functions run on Firebase Gen 2 Cloud Functions. They should NOT be accessed directly by clients (use the proxy routes above).

### `scanStream`
The core orchestration function. Handles OCR, OSINT enrichment, and AI reasoning. Enforces Firebase App Check.

### `health`
The underlying health check function. Verifies Firestore connectivity, Provider Registry initialization, and Gemini API key presence.

## Database (Firestore)

Clients use the Firebase Web SDK to interact directly with Firestore. All direct database access is governed by `firestore.rules`.
- `users/{uid}/*`: Authenticated users can read/write their own data.
- `threat_entities/{entity}`: Authenticated users can read aggregated threat data.
- `reports/{reportId}`: Authenticated users can read/write community reports.
