import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";
import tsConfigPaths from "vite-tsconfig-paths";
import viteReact from "@vitejs/plugin-react";
import path from "node:path";

const rootDir = import.meta.dirname;

export default defineConfig({
  root: path.resolve(rootDir, "spa"),
  envDir: rootDir,
  base: "/",
  plugins: [
    tailwindcss(),
    tsConfigPaths({ projects: [path.resolve(rootDir, "tsconfig.json")] }),
    viteReact(),
  ],
  resolve: {
    alias: {
      "@": path.resolve(rootDir, "src"),
    },
  },
  build: {
    outDir: path.resolve(rootDir, "dist"),
    emptyOutDir: true,
    target: "es2022",
  },
});
