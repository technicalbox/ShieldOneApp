import { describe, it, expect } from "vitest";
import { runInputStage, runLanguageStage } from "../stages.server";

describe("runInputStage", () => {
  it("normalizes text input", () => {
    const result = runInputStage({
      inputType: "text",
      text: "  Hello World  ",
      url: undefined,
    });
    expect(result.text).toBe("Hello World");
    expect(result.url).toBeNull();
    expect(result.hasImage).toBe(false);
  });

  it("normalizes url input", () => {
    const result = runInputStage({
      inputType: "url",
      text: "https://example.com",
      url: " https://example.com ",
    });
    expect(result.text).toBe("https://example.com");
    expect(result.url).toBe("https://example.com");
    expect(result.hasImage).toBe(false);
  });
});

describe("runLanguageStage", () => {
  it("detects english", () => {
    const result = runLanguageStage({ text: "Hello this is a test message" });
    expect(result.primary).toBe("en");
    expect(result.script).toBe("Latin");
  });

  it("detects hindi", () => {
    const result = runLanguageStage({ text: "नमस्ते आप कैसे हैं" });
    expect(result.primary).toBe("hi");
    expect(result.script).toBe("Devanagari");
  });
});
