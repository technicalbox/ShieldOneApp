/**
 * Zero-Exfiltration PII Sanitizer.
 *
 * Strips or redacts sensitive Personally Identifiable Information (PII)
 * before any text is transmitted across networks, submitted to external AI models,
 * or recorded in application traces.
 */
export function sanitizePii(text: string): string {
  if (!text) return text;
  return text
    // Email addresses
    .replace(/[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+/g, "[REDACTED_EMAIL]")
    // Phone numbers (international, US, and 10-digit Indian numbers)
    .replace(/(?:\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}\b/g, "[REDACTED_PHONE]")
    // OTPs, PINs, Verification codes
    .replace(/\b(?:otp|code|pin|password|passcode)(?:\s+(?:is|:|=))?[:\s\-–—]+([0-9]{4,8})\b/gi, (match, code) => {
      return match.replace(code, "[REDACTED_OTP]");
    })
    // Credit card / Bank account digits (12-19 digits)
    .replace(/\b(?:\d[ -]*?){13,19}\b/g, "[REDACTED_ACCOUNT_NUMBER]");
}

/**
 * Normalizes obfuscated or leetspeak text to detect evasion attempts.
 * E.g., "Y0ur acct will be bl0cked. Sh@re 0TP" -> "Your acct will be blocked. Share OTP"
 */
export function normalizeObfuscatedText(text: string): string {
  if (!text) return text;
  return text
    // Remove zero-width characters and soft hyphens
    .replace(/[\u200B-\u200D\uFEFF\u00AD]/g, "")
    // Normalize spaces between single letters (e.g., "O T P" -> "OTP", "K Y C" -> "KYC")
    .replace(/\b([A-Za-z0-9])\s+([A-Za-z0-9])\s+([A-Za-z0-9])\b/g, "$1$2$3")
    // Leetspeak replacements inside words
    .replace(/([a-zA-Z])0([a-zA-Z])/g, "$1o$2")
    .replace(/([a-zA-Z])@([a-zA-Z])/g, "$1a$2")
    .replace(/([a-zA-Z])1([a-zA-Z])/g, "$1i$2")
    .replace(/([a-zA-Z])3([a-zA-Z])/g, "$1e$2")
    .replace(/([a-zA-Z])\$([a-zA-Z])/g, "$1s$2")
    .replace(/([a-zA-Z])5([a-zA-Z])/g, "$1s$2")
    .replace(/([a-zA-Z])7([a-zA-Z])/g, "$1t$2")
    .replace(/([a-zA-Z])!([a-zA-Z])/g, "$1i$2")
    // Common boundary leet substitutions
    .replace(/\b0tp\b/gi, "otp")
    .replace(/\bsh@re\b/gi, "share")
    .replace(/\bbl0cked\b/gi, "blocked")
    .replace(/\by0ur\b/gi, "your")
    .replace(/\bc0nfirm\b/gi, "confirm")
    .replace(/\bupd@te\b/gi, "update");
}
