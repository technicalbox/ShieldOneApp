"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GatewayError = void 0;
exports.callGateway = callGateway;
exports.parseJsonLoose = parseJsonLoose;
const genai_1 = require("@google/genai");
class GatewayError extends Error {
    constructor(status, message) {
        super(message);
        this.status = status;
        this.name = "GatewayError";
    }
}
exports.GatewayError = GatewayError;
async function callGateway(options) {
    var _a;
    const key = process.env.GEMINI_API_KEY;
    if (!key)
        throw new GatewayError(500, "GEMINI_API_KEY is missing.");
    const ai = new genai_1.GoogleGenAI({ apiKey: key });
    const contents = options.messages.map((msg) => {
        let parts = [];
        if (typeof msg.content === "string") {
            parts = [{ text: msg.content }];
        }
        else {
            parts = msg.content.map((part) => {
                if (part.type === "text")
                    return { text: part.text };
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
            maxOutputTokens: (_a = options.maxTokens) !== null && _a !== void 0 ? _a : 2400,
            responseMimeType: options.json ? "application/json" : "text/plain",
        },
    });
    if (!response.text) {
        throw new GatewayError(500, "The analysis service returned an empty response.");
    }
    return response.text;
}
/** Models tolerate fenced JSON; strip it before parsing. */
function parseJsonLoose(raw) {
    const trimmed = raw.trim();
    const fenced = trimmed.replace(/^```(?:json)?/i, "").replace(/```$/, "");
    const candidate = fenced.trim();
    try {
        return JSON.parse(candidate);
    }
    catch (_a) {
        const start = candidate.indexOf("{");
        const end = candidate.lastIndexOf("}");
        if (start >= 0 && end > start)
            return JSON.parse(candidate.slice(start, end + 1));
        throw new Error("The analysis service returned an unreadable response.");
    }
}
//# sourceMappingURL=ai.js.map