import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEYS;
console.log("Using API Key:", apiKey ? `${apiKey.slice(0, 5)}...` : "NONE FOUND");

if (!apiKey) {
  console.error("No API key provided in environment.");
  process.exit(1);
}

const ai = new GoogleGenAI({ apiKey });

async function main() {
  const modelsToTest = [
    "gemini-2.5-flash",
    "gemini-2.0-flash",
    "gemini-1.5-flash",
    "gemini-1.5-pro",
    "gemini-2.5-pro",
    "gemini-2.0-pro-exp",
  ];

  for (const model of modelsToTest) {
    try {
      console.log(`Testing model: ${model}...`);
      const res = await ai.models.generateContent({
        model,
        contents: "Hello",
      });
      console.log(`SUCCESS [${model}]:`, res.text?.substring(0, 50));
    } catch (err: any) {
      console.error(`FAILED [${model}]:`, err.message);
    }
  }
}

main();
