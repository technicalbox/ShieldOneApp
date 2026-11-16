import dns from "node:dns/promises";
import http from "node:http";
import https from "node:https";
import { URL } from "node:url";

export interface SafeFetchOptions {
  allowedHosts?: string[];
  maxSizeBytes?: number;
  timeoutMs?: number;
  maxRedirects?: number;
  headers?: Record<string, string>;
  method?: "GET" | "POST";
  body?: string | Buffer;
}

export interface SafeFetchResponse {
  status: number;
  statusText: string;
  headers: Record<string, string>;
  body: Buffer;
  byteSize: number;
}

/**
 * Whitelist of permitted upstream threat intelligence endpoints.
 */
export const DEFAULT_ALLOWED_HOSTS = [
  "urlhaus.abuse.ch",
  "urlhaus-api.abuse.ch",
  "threatfox.abuse.ch",
  "threatfox-api.abuse.ch",
  "feodotracker.abuse.ch",
  "sslbl.abuse.ch",
  "mb-api.abuse.ch",
  "data.phishtank.com",
  "cdn.phishtank.com",
  "checkurl.phishtank.com",
  "openphish.com",
  "www.circl.lu",
  "circl.lu",
  "www.botvrij.eu",
  "botvrij.eu",
  "raw.githubusercontent.com",
];

export const MAX_BODY_SIZE_BYTES = 30 * 1024 * 1024; // 30 MB
export const DEFAULT_TIMEOUT_MS = 30000; // 30 seconds
export const MAX_REDIRECTS = 3;

/**
 * Validates whether an IP address is a private, loopback, link-local, or cloud metadata address.
 */
export function isPrivateOrReservedIp(ip: string): boolean {
  // IPv4 Loopback (127.0.0.0/8)
  if (/^127\./.test(ip)) return true;

  // IPv4 Private (10.0.0.0/8)
  if (/^10\./.test(ip)) return true;

  // IPv4 Private (172.16.0.0/12: 172.16.0.0 - 172.31.255.255)
  const match172 = ip.match(/^172\.(\d+)\./);
  if (match172) {
    const secondOctet = parseInt(match172[1], 10);
    if (secondOctet >= 16 && secondOctet <= 31) return true;
  }

  // IPv4 Private (192.168.0.0/16)
  if (/^192\.168\./.test(ip)) return true;

  // IPv4 Link-Local / Cloud Metadata (169.254.0.0/16, including 169.254.169.254)
  if (/^169\.254\./.test(ip)) return true;

  // IPv4 Broadcast / Current network (0.0.0.0/8, 255.255.255.255)
  if (/^0\./.test(ip) || ip === "255.255.255.255") return true;

  // IPv6 Loopback (::1)
  if (ip === "::1" || ip === "0:0:0:0:0:0:0:1") return true;

  // IPv6 Unique Local (fc00::/7 -> fc.. or fd..)
  if (/^[fF][cCdD]/.test(ip)) return true;

  // IPv6 Link-Local (fe80::/10)
  if (/^[fF][eE][89aAbB]/.test(ip)) return true;

  return false;
}

/**
 * Validates target URL against SSRF attack vectors.
 * Enforces hostname whitelist and verifies resolved IP is public and routable.
 */
export async function validateSafeUrl(
  urlStr: string,
  allowedHosts: string[] = DEFAULT_ALLOWED_HOSTS
): Promise<{ url: URL; resolvedIp: string }> {
  let parsed: URL;
  try {
    parsed = new URL(urlStr);
  } catch (err: any) {
    throw new Error(`Invalid URL for threat intelligence ingestion: '${urlStr}'`);
  }

  // Only HTTPS or HTTP permitted (prefer HTTPS)
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    throw new Error(`Disallowed protocol '${parsed.protocol}'; only http: and https: permitted`);
  }

  const hostname = parsed.hostname.toLowerCase();

  // 1. Whitelist enforcement
  const isAllowedHost = allowedHosts.some(
    (allowed) => hostname === allowed || hostname.endsWith(`.${allowed}`)
  );
  if (!isAllowedHost) {
    throw new Error(`SSRF Block: Host '${hostname}' is not in approved threat feed whitelist`);
  }

  // 2. Pre-fetch DNS resolution & IP check
  let address = "";
  try {
    const lookupResult = await dns.lookup(hostname, { all: false });
    address = lookupResult.address;
  } catch (dnsErr: any) {
    throw new Error(`DNS lookup failed for feed host '${hostname}': ${dnsErr.message}`);
  }

  if (isPrivateOrReservedIp(address)) {
    throw new Error(
      `SSRF Block: Resolved IP '${address}' for host '${hostname}' is a reserved/private address`
    );
  }

  return { url: parsed, resolvedIp: address };
}

/**
 * Performs a hardened HTTP GET request with SSRF defense, streaming size bounds, and timeout.
 */
export async function safeFetchFeed(
  targetUrl: string,
  options: SafeFetchOptions = {}
): Promise<SafeFetchResponse> {
  const allowedHosts = options.allowedHosts ?? DEFAULT_ALLOWED_HOSTS;
  const maxSizeBytes = options.maxSizeBytes ?? MAX_BODY_SIZE_BYTES;
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const maxRedirects = options.maxRedirects ?? MAX_REDIRECTS;

  let currentUrl = targetUrl;
  let redirectsCount = 0;

  while (redirectsCount <= maxRedirects) {
    const { url } = await validateSafeUrl(currentUrl, allowedHosts);

    const client = url.protocol === "https:" ? https : http;

    const requestHeaders: Record<string, string> = {
      "User-Agent": "ShieldOne-Threat-Feed-Manager/2.6.2",
      Accept: "text/csv, application/json, text/plain, */*",
      ...options.headers,
    };

    const res = await new Promise<{
      statusCode: number;
      statusMessage: string;
      headers: Record<string, string>;
      body: Buffer;
    }>((resolve, reject) => {
      const timer = setTimeout(() => {
        req.destroy(new Error(`Feed request timed out after ${timeoutMs}ms`));
      }, timeoutMs);

      const req = client.request(
        url,
        {
          method: options.method || "GET",
          headers: requestHeaders,
        },
        (response) => {
          const chunks: Buffer[] = [];
          let bytesReceived = 0;

          response.on("data", (chunk: Buffer) => {
            bytesReceived += chunk.length;
            if (bytesReceived > maxSizeBytes) {
              clearTimeout(timer);
              req.destroy(
                new Error(
                  `Feed payload exceeded maximum permitted size of ${maxSizeBytes} bytes (received ${bytesReceived} bytes)`
                )
              );
              return;
            }
            chunks.push(chunk);
          });

          response.on("end", () => {
            clearTimeout(timer);
            const flatHeaders: Record<string, string> = {};
            for (const [k, v] of Object.entries(response.headers)) {
              if (Array.isArray(v)) {
                flatHeaders[k.toLowerCase()] = v.join(", ");
              } else if (v) {
                flatHeaders[k.toLowerCase()] = v;
              }
            }

            resolve({
              statusCode: response.statusCode || 0,
              statusMessage: response.statusMessage || "",
              headers: flatHeaders,
              body: Buffer.concat(chunks),
            });
          });

          response.on("error", (err) => {
            clearTimeout(timer);
            reject(err);
          });
        }
      );

      req.on("error", (err) => {
        clearTimeout(timer);
        reject(err);
      });

      if (options.body) {
        req.write(options.body);
      }
      req.end();
    });

    // Handle 3xx Redirects safely
    if (res.statusCode >= 300 && res.statusCode < 400 && res.headers["location"]) {
      redirectsCount++;
      if (redirectsCount > maxRedirects) {
        throw new Error(`Exceeded maximum allowed redirects (${maxRedirects})`);
      }
      // Resolve redirect against current URL
      currentUrl = new URL(res.headers["location"], url).toString();
      continue;
    }

    if (res.statusCode < 200 || res.statusCode >= 300) {
      throw new Error(
        `Upstream feed returned HTTP ${res.statusCode}: ${res.statusMessage || "Error"}`
      );
    }

    return {
      status: res.statusCode,
      statusText: res.statusMessage,
      headers: res.headers,
      body: res.body,
      byteSize: res.body.length,
    };
  }

  throw new Error(`Exceeded maximum allowed redirects (${maxRedirects})`);
}
