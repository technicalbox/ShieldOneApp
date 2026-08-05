import { db } from "../src/server/admin";
import { registry } from "../src/server/providers/registry/ProviderRegistry";

export default async function handler(req: any, res: any) {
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

  try {
    await db.collection("health_check").limit(1).get();
    status.services.firestore = "up";
  } catch (e) {
    status.services.firestore = "down";
    status.status = "degraded";
  }

  try {
    const providerCount = registry.getProvidersFor("domain").length + registry.getProvidersFor("ip").length;
    status.services.providers = providerCount > 0 ? "up" : "down";
  } catch (e) {
    status.services.providers = "error";
  }

  if (process.env["GEMINI_API_KEY"]) {
    status.services.gemini = "configured";
  } else {
    status.services.gemini = "missing_key";
    status.status = "degraded";
  }

  const statusCode = status.status === "ok" ? 200 : 503;
  return res.status(statusCode).json(status);
}
