# Deployment Guide

## Prerequisites

- Node.js 24+
- Vercel CLI (`npm i -g vercel`)
- Firebase CLI (`npm i -g firebase-tools`)
- Google Cloud Project with Billing Enabled

## 1. Firebase Setup

1. Initialize Firebase:
   ```bash
   firebase login
   firebase use --add
   ```
2. Enable Authentication (Email/Password & Google) in the Firebase Console.
3. Enable Firestore Database (Native mode).
4. Deploy Firestore Rules & Indexes:
   ```bash
   firebase deploy --only firestore
   ```

## 2. Cloud Functions Setup

1. Navigate to the functions directory:
   ```bash
   cd functions
   npm install
   ```
2. Set Firebase Secrets:
   ```bash
   firebase functions:secrets:set GEMINI_API_KEY
   firebase functions:secrets:set VIRUSTOTAL_API_KEY
   firebase functions:secrets:set SAFE_BROWSING_API_KEY
   firebase functions:secrets:set ABUSEIPDB_API_KEY
   firebase functions:secrets:set APININJAS_API_KEY
   ```
3. Deploy functions:
   ```bash
   firebase deploy --only functions
   ```
4. Note the URL of the `scanStream` and `health` functions.

## 3. Frontend Deployment (Vercel)

1. Ensure the `nitro` preset in `vite.config.ts` is set to `vercel`.
2. Connect your repository to Vercel.
3. Add the following Environment Variables in Vercel:
   ```env
   VITE_API_BASE_URL=https://us-central1-<YOUR-PROJECT-ID>.cloudfunctions.net
   VITE_FIREBASE_API_KEY=...
   VITE_FIREBASE_AUTH_DOMAIN=...
   VITE_FIREBASE_PROJECT_ID=...
   VITE_FIREBASE_STORAGE_BUCKET=...
   VITE_FIREBASE_MESSAGING_SENDER_ID=...
   VITE_FIREBASE_APP_ID=...
   ```
4. Trigger a deployment. Vercel will automatically build the React SSR bundle.

## 4. Post-Deployment Verification

1. Verify the frontend loads over HTTPS.
2. Check the Health Endpoint: `https://<YOUR-VERCEL-DOMAIN>/api/health`
3. Verify that App Check is enabled and enforced on the Cloud Functions in the Firebase Console.
