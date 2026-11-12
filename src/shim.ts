import { fileURLToPath } from "url";
import path from "path";
import { createRequire } from "module";

// Shim __dirname and __filename
if (typeof globalThis.__dirname === "undefined") {
  const _filename = fileURLToPath(import.meta.url);
  globalThis.__filename = _filename;
  globalThis.__dirname = path.dirname(_filename);
}

// Shim require
if (typeof globalThis.require === "undefined") {
  globalThis.require = createRequire(import.meta.url);
}
