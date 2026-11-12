/**
 * Compresses and normalizes text before sending it to an AI model to reduce token usage and improve reliability.
 */
export function compressInputText(text: string): string {
  if (!text) return "";
  
  let compressed = text;
  
  // 1. Normalize Unicode (e.g. handle weird zero-width spaces or combined characters)
  compressed = compressed.normalize("NFKC");
  
  // 2. Remove multiple blank lines (max 1 consecutive blank line)
  compressed = compressed.replace(/\n{3,}/g, "\n\n");
  
  // 3. Remove horizontal whitespace runs (keep single spaces)
  compressed = compressed.replace(/[ \t]{2,}/g, " ");
  
  // 4. Strip basic tracking parameters from URLs if they are just floating in text
  // (Simplified regex for demonstration; in production, you'd want a more robust URL parser)
  compressed = compressed.replace(/(\?|&)(utm_[a-z]+|gclid|fbclid)=[^&\s]+/gi, "");
  
  // Clean up trailing ampersands or question marks left by the regex
  compressed = compressed.replace(/[\?&](\s|$)/g, "$1");
  
  return compressed.trim();
}

/**
 * Truncates an extremely long input string while attempting to preserve the most important parts
 * (usually the beginning and the end of the text for phishing/scam analysis).
 */
export function truncateForAi(text: string, maxLength: number = 10000): string {
  if (text.length <= maxLength) return text;
  
  const half = Math.floor((maxLength - 50) / 2);
  const beginning = text.substring(0, half);
  const end = text.substring(text.length - half);
  
  return `${beginning}\n\n...[CONTENT TRUNCATED FOR LENGTH]...\n\n${end}`;
}
