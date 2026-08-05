import { fileURLToPath } from 'url';
import { dirname } from 'path';

// Shim __dirname for CJS modules (like google-gax) that get bundled into ESM on Vercel Node runtime
if (typeof globalThis.__dirname === 'undefined') {
  globalThis.__dirname = dirname(fileURLToPath(import.meta.url));
}
if (typeof globalThis.__filename === 'undefined') {
  globalThis.__filename = fileURLToPath(import.meta.url);
}
