import { GoogleGenAI } from "@google/genai";
import { geminiManager } from "../ai/gemini-manager";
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
  scanId?: string;
  inputType?: string;
}): Promise<string> {
  return await geminiManager.generateContent(options.messages, {
    model: options.model,
    maxTokens: options.maxTokens,
    json: options.json,
    scanId: options.scanId,
    inputType: options.inputType,
  });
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
