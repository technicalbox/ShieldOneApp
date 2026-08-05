import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";
import tsConfigPaths from "vite-tsconfig-paths";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";

export default defineConfig({
  plugins: [
    tailwindcss(),
    tsConfigPaths({ projects: ["./tsconfig.json"] }),
    tanstackStart({
      server: { entry: "server" }
    }),
    nitro({
      defaultPreset: "vercel",
      handlers: [
        {
          route: '/api/health',
          handler: './server/api/health.ts'
        },
        {
          route: '/api/scan/stream',
          handler: './server/api/scan/stream.ts'
        }
      ]
    }),
    viteReact(),
  ],
  resolve: {
    alias: { "@": `${process.cwd()}/src` },
  },
  server: {
    host: "::",
    port: 8080,
  },
  ssr: {
    external: ["firebase-admin", "@google-cloud/firestore"],
  }
});
