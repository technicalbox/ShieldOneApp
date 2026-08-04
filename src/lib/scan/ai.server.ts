/** Lovable AI Gateway access. Server only — the key never leaves this boundary. */

const GATEWAY_URL = "https://ai.gateway.lovable.dev/v1/chat/completions";

export type ChatContent =
  | { type: "text"; text: string }
  | { type: "image_url"; image_url: { url: string } };

export type ChatMessage = {
  role: "system" | "user";
  content: string | ChatContent[];
};

export class GatewayError extends Error {
  readonly status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
    this.name = "GatewayError";
  }
}

export async function callGateway(options: {
  model: string;
  messages: ChatMessage[];
  json?: boolean;
  maxTokens?: number;
}): Promise<string> {
  const key = process.env["LOVABLE_API_KEY"];
  if (!key) throw new GatewayError(500, "AI is not configured for this project.");

  const body: Record<string, unknown> = {
    model: options.model,
    messages: options.messages,
    max_tokens: options.maxTokens ?? 2400,
  };
  if (options.json) body["response_format"] = { type: "json_object" };

  const response = await fetch(GATEWAY_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Lovable-API-Key": key,
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    if (response.status === 429)
      throw new GatewayError(429, "The analysis service is busy. Try again in a moment.");
    if (response.status === 402)
      throw new GatewayError(402, "AI credits are exhausted for this workspace.");
    console.error("AI gateway error", response.status, detail.slice(0, 500));
    throw new GatewayError(response.status, "The analysis service could not be reached.");
  }

  const payload = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  return payload.choices?.[0]?.message?.content ?? "";
}

/** Models tolerate fenced JSON; strip it before parsing. */
export function parseJsonLoose(raw: string): unknown {
  const trimmed = raw.trim();
  const fenced = trimmed.replace(/^```(?:json)?/i, "").replace(/```$/, "");
  const candidate = fenced.trim();
  try {
    return JSON.parse(candidate);
  } catch {
    const start = candidate.indexOf("{");
    const end = candidate.lastIndexOf("}");
    if (start >= 0 && end > start) return JSON.parse(candidate.slice(start, end + 1));
    throw new Error("The analysis service returned an unreadable response.");
  }
}
