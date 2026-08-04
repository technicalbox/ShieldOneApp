import { createFileRoute } from "@tanstack/react-router";

const FUNCTIONS_BASE =
  import.meta.env["VITE_API_BASE_URL"] ||
  "https://us-central1-studio-1341822056-fae2a.cloudfunctions.net";

export const Route = createFileRoute("/api/scan/stream")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const endpoint = `${FUNCTIONS_BASE}/scanStream`;

        try {
          const proxyRes = await fetch(endpoint, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: request.headers.get("Authorization") || "",
            },
            body: await request.text(),
          });

          // Forward the SSE response stream back to the client
          return new Response(proxyRes.body, {
            status: proxyRes.status,
            headers: {
              "Content-Type": "text/event-stream; charset=utf-8",
              "Cache-Control": "no-cache, no-transform",
              Connection: "keep-alive",
            },
          });
        } catch (error) {
          console.error("Failed to proxy scanStream", error);
          return new Response("Scan pipeline proxy failed", { status: 500 });
        }
      },
    },
  },
});
