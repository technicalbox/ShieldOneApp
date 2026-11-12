# Security

## Threat Model

ShieldOne handles potentially malicious URLs and text. The following protections are in place:

### 1. Client-Side Protections
- React 19 inherently escapes rendered content, preventing XSS.
- The UI never renders a scanned URL as a clickable link without explicit user intent and clear warnings.
- The OCR processing is done strictly in the backend, meaning malicious SVGs or crafted image files cannot exploit client-side parsers.

### 2. Backend Protections (Firebase)
- **App Check**: Cloud Functions enforce Firebase App Check to ensure requests originate from the verified Vercel frontend.
- **Authentication**: `scanStream` requires a valid Firebase ID token in the `Authorization` header. Unauthenticated users cannot scan.
- **CORS**: Cloud Functions limit cross-origin requests. (Note: TanStack Start API routes bypass this by acting as a server-to-server proxy, but the proxy itself enforces same-origin policies for its clients).

### 3. API Key Security
- **No Client Keys**: OSINT provider API keys (VirusTotal, Gemini, etc.) are never exposed to the client.
- **Secret Manager**: All API keys are stored securely in Google Cloud Secret Manager and injected into Cloud Functions at runtime.

### 4. Firestore Security Rules
- Least-privilege rules govern all database access.
- Users can only read, write, and delete documents where `resource.data.user_id == request.auth.uid`.
- Global threat entity aggregates are read-only for standard users.
