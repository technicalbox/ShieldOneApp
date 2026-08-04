import { createFileRoute } from "@tanstack/react-router";


export const Route = createFileRoute("/api/health")({
  server: {
    handlers: {
      GET: async () => {
        const { db } = await import("../../server/admin");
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
          await db.collection("health_check").limit(1).get();
          status.services.firestore = "up";
        } catch (e) {
          status.services.firestore = "down";
          status.status = "degraded";
        }

        // 2. Providers availability
        try {
          const { registry } = await import("../../server/providers/registry/ProviderRegistry");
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
      },
    },
  },
});
