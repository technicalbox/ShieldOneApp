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
