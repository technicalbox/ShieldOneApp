import { isNativePlatform } from "./platform";

/**
 * Returns the production/configured API base URL.
 * In native Capacitor (Android), relative requests like `fetch('/api/...')`
 * would target local asset server (`https://localhost/api/...`) which does not exist.
 * Therefore, native Android builds route API calls to the deployed backend.
 */
export function getApiBaseUrl(): string {
  // Only native platforms (Android / iOS) require an absolute remote backend URL
  if (isNativePlatform()) {
    const configuredUrl = import.meta.env.VITE_API_BASE_URL;
    if (configuredUrl && typeof configuredUrl === "string" && configuredUrl.trim().length > 0) {
      return configuredUrl.trim().replace(/\/+$/, "");
    }
    console.warn(
      "[Platform] VITE_API_BASE_URL is not explicitly configured. Defaulting to production backend: https://shieldone.vercel.app"
    );
    return "https://shieldone.vercel.app";
  }

  // Web environment (localhost or deployed web) always uses same-origin relative paths
  return "";
}

/**
 * Resolves an API path (e.g. '/api/scan/stream') to an absolute or relative URL
 * depending on platform.
 */
export function resolveApiUrl(path: string): string {
  const base = getApiBaseUrl();
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return base ? `${base}${normalizedPath}` : normalizedPath;
}

