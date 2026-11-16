import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";

describe("Task 3 — Client Secret Leakage & Bundle Security Audit", () => {
  const projectRoot = path.resolve(__dirname, "../../../../");

  it("ensures no client-side source code references GEMINI_API_KEY directly", () => {
    const clientDirs = [
      path.join(projectRoot, "src/lib"),
      path.join(projectRoot, "src/routes"),
      path.join(projectRoot, "src/components"),
      path.join(projectRoot, "spa"),
    ];

    function checkDir(dir: string) {
      if (!fs.existsSync(dir)) return;
      const entries = fs.readdirSync(dir, { withFileTypes: true });
      for (const entry of entries) {
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory() && entry.name !== "node_modules" && entry.name !== "__tests__") {
          checkDir(fullPath);
        } else if (entry.isFile() && (entry.name.endsWith(".ts") || entry.name.endsWith(".tsx"))) {
          const content = fs.readFileSync(fullPath, "utf-8");
          // Client code must never access GEMINI_API_KEY
          expect(
            content.includes("process.env.GEMINI_API_KEY") ||
            content.includes("process.env.VITE_GEMINI_API_KEY") ||
            content.includes("import.meta.env.VITE_GEMINI_API_KEY")
          ).toBe(false);
        }
      }
    }

    for (const dir of clientDirs) {
      checkDir(dir);
    }
  });

  it("ensures key-pool does not look up VITE_ prefixed keys", () => {
    const keyPoolPath = path.join(projectRoot, "src/server/ai/key-pool.ts");
    const content = fs.readFileSync(keyPoolPath, "utf-8");
    expect(content.includes("VITE_GEMINI_API_KEY")).toBe(false);
    expect(content.includes("import.meta")).toBe(false);
  });
});

