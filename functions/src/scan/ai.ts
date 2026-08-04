import { GoogleGenAI } from "@google/genai";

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
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new GatewayError(500, "GEMINI_API_KEY is missing.");

  const ai = new GoogleGenAI({ apiKey: key });

  const contents = options.messages.map((msg) => {
    let parts = [];
    if (typeof msg.content === "string") {
      parts = [{ text: msg.content }];
    } else {
      parts = msg.content.map((part) => {
        if (part.type === "text") return { text: part.text };
        if (part.type === "image_url") {
          // extract base64 from data:image/jpeg;base64,...
          const match = part.image_url.url.match(/^data:(image\/\w+);base64,(.*)$/);
          if (match) {
            return {
              inlineData: {
                mimeType: match[1],
                data: match[2],
              },
            };
          }
          throw new Error("Unsupported image format");
        }
        return { text: "" };
      });
    }
    
    // Google Gen AI uses "model" instead of "system"
    return {
      role: msg.role === "system" ? "model" : "user",
      parts,
    };
  });

  const response = await ai.models.generateContent({
    model: options.model,
    contents,
    config: {
      maxOutputTokens: options.maxTokens ?? 2400,
      responseMimeType: options.json ? "application/json" : "text/plain",
    },
  });

  if (!response.text) {
    throw new GatewayError(500, "The analysis service returned an empty response.");
  }

  return response.text;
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
