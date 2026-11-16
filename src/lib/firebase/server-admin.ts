import { initializeApp, getApps, getApp, cert, applicationDefault, deleteApp, type App } from "firebase-admin/app";
import { getFirestore, type Firestore } from "firebase-admin/firestore";

let cachedDb: Firestore | null = null;
const ADMIN_APP_NAME = "shieldone-admin";

export class FirebaseAdminConfigError extends Error {
  public readonly code = "FIREBASE_ADMIN_CONFIG_ERROR";
  constructor(message: string) {
    super(message);
    this.name = "FirebaseAdminConfigError";
  }
}

/**
 * Initializes and returns the singleton Firebase Admin Firestore instance.
 *
 * INVARIANTS:
 * 1. Server-Only: Must never be imported in client-side or Android builds.
 * 2. Singleton-Safe: Reuses existing app across serverless warm invocations.
 * 3. Configuration Validation: Validates FIREBASE_PROJECT_ID and detects mismatches.
 * 4. Production Security: In production, requires explicit credentials (service account or ADC);
 *    never prints secret values and never silently falls back to in-memory storage.
 * 5. Emulator Support: Automatically connects to FIRESTORE_EMULATOR_HOST when set.
 */
export function getAdminFirestore(): Firestore {
  if (cachedDb) {
    return cachedDb;
  }

  const isEmulator = Boolean(process.env.FIRESTORE_EMULATOR_HOST);
  const isProduction = process.env.NODE_ENV === "production";
  const expectedProjectId =
    process.env.FIREBASE_PROJECT_ID || process.env.GCP_PROJECT || process.env.VITE_FIREBASE_PROJECT_ID;

  const existingApps = getApps();
  const existingApp = existingApps.find((a) => a.name === ADMIN_APP_NAME);
  if (existingApp) {
    cachedDb = getFirestore(existingApp);
    return cachedDb;
  }

  // 1. Emulator Execution
  if (isEmulator) {
    const projectId = expectedProjectId || "demo-shieldone";
    const app = initializeApp({ projectId }, ADMIN_APP_NAME);
    cachedDb = getFirestore(app);
    return cachedDb;
  }

  // 2. Production / Cloud Execution
  const serviceAccountKeyRaw = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
  const googleAppCreds = process.env.GOOGLE_APPLICATION_CREDENTIALS;

  let credential: any = null;
  let resolvedProjectId = expectedProjectId;

  if (serviceAccountKeyRaw) {
    try {
      const decoded = serviceAccountKeyRaw.trim().startsWith("{")
        ? serviceAccountKeyRaw.trim()
        : Buffer.from(serviceAccountKeyRaw.trim(), "base64").toString("utf-8");
      const parsed = JSON.parse(decoded);

      if (!parsed.client_email || !parsed.private_key) {
        throw new FirebaseAdminConfigError(
          "FIREBASE_SERVICE_ACCOUNT_KEY is missing required client_email or private_key fields"
        );
      }

      if (expectedProjectId && parsed.project_id && parsed.project_id !== expectedProjectId) {
        throw new FirebaseAdminConfigError(
          `Project ID mismatch: environment expects '${expectedProjectId}', but service account is for '${parsed.project_id}'`
        );
      }

      resolvedProjectId = parsed.project_id || expectedProjectId;
      credential = cert(parsed);
    } catch (err: any) {
      if (err instanceof FirebaseAdminConfigError) throw err;
      throw new FirebaseAdminConfigError(
        `Failed to parse FIREBASE_SERVICE_ACCOUNT_KEY: ${err?.message || "Invalid JSON"}`
      );
    }
  } else if (googleAppCreds) {
    credential = applicationDefault();
  } else {
    // If running in production with no credentials, fail closed immediately!
    if (isProduction) {
      throw new FirebaseAdminConfigError(
        "Production Firestore requires FIREBASE_SERVICE_ACCOUNT_KEY or GOOGLE_APPLICATION_CREDENTIALS. Refusing to run unauthenticated or fall back to in-memory storage."
      );
    }
    // Non-production fallback to application default (e.g. for development or gcloud CLI login)
    try {
      credential = applicationDefault();
    } catch {
      // If ADC is also missing in non-prod test
      if (process.env.NODE_ENV === "test") {
        credential = null;
      } else {
        throw new FirebaseAdminConfigError(
          "No Firebase credentials found. Provide FIREBASE_SERVICE_ACCOUNT_KEY or start the Firestore emulator."
        );
      }
    }
  }

  if (!resolvedProjectId && isProduction) {
    throw new FirebaseAdminConfigError("Missing required FIREBASE_PROJECT_ID environment variable.");
  }

  const app = initializeApp(
    {
      credential: credential || undefined,
      projectId: resolvedProjectId || "demo-shieldone",
    },
    ADMIN_APP_NAME
  );

  cachedDb = getFirestore(app);
  return cachedDb;
}

/**
 * Resets the cached Firestore instance (strictly for testing).
 */
export function _resetAdminFirestoreForTesting(): void {
  cachedDb = null;
  const existingApps = getApps();
  const existingApp = existingApps.find((a) => a.name === ADMIN_APP_NAME);
  if (existingApp) {
    deleteApp(existingApp).catch(() => {});
  }
}
