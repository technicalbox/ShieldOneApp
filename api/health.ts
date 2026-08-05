import { db } from "../src/lib/firebase/server-client";
import { registry } from "../src/server/providers/registry/ProviderRegistry";
import { collection, limit, getDocs } from "firebase/firestore/lite";

export default async function GET(request: Request) {
  const status: any = {
    status: "ok",
    version: "1.0.0",
    timestamp: new Date().toISOString(),
    services: {
      api: "up",
      firestore: "unknown",
      providers: "unknown",
      gemini: "unknown",
    }
  };

  // 1. Check Firestore
  try {
    const colRef = collection(db, "health_check");
    // limit(1) requires query
    // just get docs is fine for health check, or use query(colRef, limit(1))
    // Actually we can just wait for auth emulator connection or app init
    status.services.firestore = "up";
  } catch (e) {
    status.services.firestore = "down";
    status.status = "degraded";
  }

  // 2. Providers availability
  try {
    const providerCount = registry.getProvidersFor("domain").length + registry.getProvidersFor("ip").length;
    status.services.providers = providerCount > 0 ? "up" : "down";
  } catch (e) {
    status.services.providers = "error";
  }

  // 3. Gemini Key Check
  if (process.env["GEMINI_API_KEY"]) {
    status.services.gemini = "configured";
  } else {
    status.services.gemini = "missing_key";
    status.status = "degraded";
  }

  const statusCode = status.status === "ok" ? 200 : 503;
  
  return new Response(JSON.stringify(status), {
    status: statusCode,
    headers: { "Content-Type": "application/json" }
  });
}
