import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/health")({
  server: {
    handlers: {
      GET: async () => {
        const url = import.meta.env.VITE_API_BASE_URL;
        if (!url) {
          return new Response(JSON.stringify({ error: "Missing VITE_API_BASE_URL" }), { 
            status: 500,
            headers: { "Content-Type": "application/json" }
          });
        }

        const endpoint = `${url}/health`;
        
        try {
          const proxyRes = await fetch(endpoint, {
            method: "GET",
          });

          return new Response(proxyRes.body, {
            status: proxyRes.status,
            headers: {
              "Content-Type": "application/json",
            },
          });
        } catch (error) {
          console.error("Failed to proxy health endpoint", error);
          return new Response(JSON.stringify({ error: "Health proxy failed" }), { 
            status: 500,
            headers: { "Content-Type": "application/json" }
          });
        }
      },
    },
  },
});
