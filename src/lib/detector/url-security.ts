import type { IntelligenceLookup, UrlSecurityCheck } from "./types";

const REDIRECT_PARAMS = [
  "url",
  "redirect",
  "redirect_url",
  "redirect_to",
  "dest",
  "destination",
  "target",
  "next",
  "link",
  "q",
  "r",
  "continue",
  "return_to",
  "out",
];

const DANGEROUS_EXTENSIONS = /\.(exe|scr|bat|cmd|ps1|vbs|msi|apk|dmg|iso|zip|rar)$/i;

const USER_HOSTED_DOMAINS = ["github.com", "cloudflare.com", "firebaseapp.com", "web.app", "pages.dev"];

/**
 * Validates whether a URL safely belongs to a trusted domain.
 * Enforces strict security checks so that trusted domains NEVER override contradictory threat evidence:
 * 1. Strictly rejects Internationalized Domain Names (IDN) / punycode lookalikes.
 * 2. Strictly blocks open redirects pointing to external URLs.
 * 3. Strictly blocks direct downloads of executables, scripts, or archives.
 * 4. Strictly blocks credential-harvesting paths on user-hosted platforms.
 */
export function evaluateUrlSecurity(rawUrl: string, lookup?: IntelligenceLookup): UrlSecurityCheck {
  try {
    const parsed = new URL(rawUrl.startsWith("http") ? rawUrl : `https://${rawUrl}`);
    const hostname = parsed.hostname.toLowerCase();

    // 1. Lookalike / Internationalized Domain Name (IDN) check
    if (/[^\x00-\x7F]/.test(hostname) || hostname.startsWith("xn--") || hostname.includes(".xn--")) {
      return { isSafeTrusted: false, riskReason: "Internationalized/punycode lookalike domain" };
    }

    // 2. Query intelligence lookup if available
    const trusted = lookup?.checkTrustedDomain(hostname) || null;
    if (!trusted) {
      return { isSafeTrusted: false };
    }

    // 3. Open Redirect parameter check
    for (const [key, val] of parsed.searchParams.entries()) {
      if (REDIRECT_PARAMS.includes(key.toLowerCase())) {
        if (/^https?:\/\//i.test(val) || val.startsWith("//")) {
          return {
            isSafeTrusted: false,
            trustedDomain: trusted.domain,
            riskReason: `Potential open redirect via parameter '${key}' pointing to external URL`,
          };
        }
      }
    }

    // 4. Suspicious executable / dangerous file download extension
    if (DANGEROUS_EXTENSIONS.test(parsed.pathname)) {
      return {
        isSafeTrusted: false,
        trustedDomain: trusted.domain,
        riskReason: `Direct download link to potentially dangerous executable/archive (${parsed.pathname})`,
      };
    }

    // 5. Credential-harvesting paths on user-content / hosted platforms
    const isUserHosted = USER_HOSTED_DOMAINS.some((d) => hostname === d || hostname.endsWith("." + d));
    if (isUserHosted && /\/(login|signin|verify|auth|wallet|update|password)/i.test(parsed.pathname)) {
      return {
        isSafeTrusted: false,
        trustedDomain: trusted.domain,
        riskReason: `Credential-harvesting path on user-hosted platform (${parsed.pathname})`,
      };
    }

    return {
      isSafeTrusted: true,
      trustedDomain: trusted.domain,
      category: trusted.category,
    };
  } catch {
    return { isSafeTrusted: false, riskReason: "Invalid URL syntax" };
  }
}

/**
 * Strips sensitive query parameters, tokens, credentials, and hash fragments from a URL
 * before transmitting to external reputation providers or recording in metadata.
 * Ensures tokens like ?token=..., ?auth=..., ?session=... never leave the device.
 */
export function sanitizeUrlForLookup(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl.startsWith("http") ? rawUrl : `https://${rawUrl}`);
    parsed.username = "";
    parsed.password = "";
    parsed.hash = "";
    const sensitiveKeys = [
      "token", "auth", "key", "secret", "password", "pwd", "pass", "code",
      "otp", "pin", "jwt", "session", "session_id", "access_token", "id_token",
      "refresh_token", "sig", "signature", "user", "username", "email", "phone"
    ];
    for (const key of Array.from(parsed.searchParams.keys())) {
      if (sensitiveKeys.some((s) => key.toLowerCase().includes(s))) {
        parsed.searchParams.delete(key);
      }
    }
    return parsed.toString();
  } catch {
    return rawUrl.split("?")[0].split("#")[0];
  }
}

