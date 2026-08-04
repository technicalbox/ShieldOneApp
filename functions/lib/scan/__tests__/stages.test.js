"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const vitest_1 = require("vitest");
const stages_server_1 = require("../stages.server");
(0, vitest_1.describe)("runInputStage", () => {
    (0, vitest_1.it)("normalizes text input", () => {
        const result = (0, stages_server_1.runInputStage)({
            inputType: "text",
            text: "  Hello World  ",
            url: undefined,
        });
        (0, vitest_1.expect)(result.text).toBe("Hello World");
        (0, vitest_1.expect)(result.url).toBeNull();
        (0, vitest_1.expect)(result.hasImage).toBe(false);
    });
    (0, vitest_1.it)("normalizes url input", () => {
        const result = (0, stages_server_1.runInputStage)({
            inputType: "url",
            text: "https://example.com",
            url: " https://example.com ",
        });
        (0, vitest_1.expect)(result.text).toBe("https://example.com");
        (0, vitest_1.expect)(result.url).toBe("https://example.com");
        (0, vitest_1.expect)(result.hasImage).toBe(false);
    });
});
(0, vitest_1.describe)("runLanguageStage", () => {
    (0, vitest_1.it)("detects english", () => {
        const result = (0, stages_server_1.runLanguageStage)({ text: "Hello this is a test message" });
        (0, vitest_1.expect)(result.primary).toBe("en");
        (0, vitest_1.expect)(result.script).toBe("Latin");
    });
    (0, vitest_1.it)("detects hindi", () => {
        const result = (0, stages_server_1.runLanguageStage)({ text: "नमस्ते आप कैसे हैं" });
        (0, vitest_1.expect)(result.primary).toBe("hi");
        (0, vitest_1.expect)(result.script).toBe("Devanagari");
    });
});
//# sourceMappingURL=stages.test.js.map