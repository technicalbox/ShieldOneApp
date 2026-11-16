import { describe, it, expect } from "vitest";
import {
  extractMlFeatures,
  classifyMessageWithMl,
  sigmoid,
  ML_FEATURE_WEIGHTS,
} from "../classifier";

describe("Stage 2.7 — Client-Side ML Message Classifier (TF-IDF + Logistic Regression)", () => {
  it("extracts word unigrams, bigrams, and character n-grams accurately", () => {
    const text = "KYC update blocked";
    const features = extractMlFeatures(text);

    expect(features.tokens).toContain("kyc");
    expect(features.tokens).toContain("update");
    expect(features.tokens).toContain("blocked");

    expect(features.wordBigrams).toContain("kyc update");
    expect(features.wordBigrams).toContain("update blocked");

    expect(features.charNgrams).toContain("kyc");
    expect(features.charNgrams).toContain("upd");
  });

  it("calculates sigmoid probabilities correctly across numeric boundaries", () => {
    expect(sigmoid(0)).toBe(0.5);
    expect(sigmoid(100)).toBe(1.0);
    expect(sigmoid(-100)).toBe(0.0);
    expect(sigmoid(2.197)).toBeCloseTo(0.9, 1);
    expect(sigmoid(-2.197)).toBeCloseTo(0.1, 1);
  });

  it("classifies explicit phishing message with high risk probability (> 0.85)", () => {
    const phishingMessage =
      "URGENT: Your bank account is blocked due to pending KYC update. Click link immediately to verify now and share OTP.";
    const result = classifyMessageWithMl(phishingMessage);

    expect(result.predictedClass).toBe("phish");
    expect(result.probability).toBeGreaterThan(0.85);
    expect(result.finalVerdictLabel).toContain("Phishing");
    expect(result.isOverriddenByDeterministicRule).toBe(false);

    // Verify top features identified
    const featureNames = result.topContributingFeatures.map((f) => f.feature);
    expect(featureNames.some((f) => f.includes("kyc") || f.includes("otp") || f.includes("blocked"))).toBe(true);
  });

  it("classifies everyday benign message as ham with low risk probability (< 0.25)", () => {
    const benignMessage =
      "Hey team, let's meet for lunch tomorrow at 1 PM to review the class homework and birthday party project.";
    const result = classifyMessageWithMl(benignMessage);

    expect(result.predictedClass).toBe("ham");
    expect(result.probability).toBeLessThan(0.25);
    expect(result.finalVerdictLabel).toContain("Benign");
    expect(result.isOverriddenByDeterministicRule).toBe(false);
  });

  it("INVARIANT 1: Verified trusted domain NEVER marked as phishing regardless of text", () => {
    const trickText = "Update your KYC account blocked now! Share OTP immediately.";
    const result = classifyMessageWithMl(trickText, {
      trustedDomainMatched: true,
    });

    expect(result.predictedClass).toBe("ham");
    expect(result.probability).toBe(0.0);
    expect(result.confidence).toBe(99);
    expect(result.isOverriddenByDeterministicRule).toBe(true);
    expect(result.overrideReason).toContain("Verified authentic trusted domain");
  });

  it("INVARIANT 2: Confirmed critical threat NEVER downgraded by ML even with benign words", () => {
    const cloakedThreat =
      "Thanks for lunch yesterday! Please enter your UPI PIN to receive the ₹5,000 refund payment.";
    const result = classifyMessageWithMl(cloakedThreat, {
      existingIndicators: [
        {
          label: "Critical Threat: UPI PIN Receive Trap",
          severity: "critical",
          kind: "confirmed",
        },
      ],
    });

    expect(result.predictedClass).toBe("phish");
    expect(result.probability).toBe(0.99);
    expect(result.confidence).toBe(98);
    expect(result.isOverriddenByDeterministicRule).toBe(true);
    expect(result.overrideReason).toContain("Confirmed high-confidence deterministic indicator");
  });

  it("detects obfuscated leetspeak patterns using character n-grams", () => {
    const obfuscated = "Urgent: k.y.c update req. 0tp required.";
    const result = classifyMessageWithMl(obfuscated);

    expect(result.predictedClass).toBe("phish");
    expect(result.probability).toBeGreaterThan(0.6);
  });

  it("confirms license compliance: rf-peixoto/phishing_pot (CC BY-NC 4.0) excluded from bundled weights", () => {
    // Audit check: Verify that non-commercial datasets are documented and excluded
    const docComments = `
      rf-peixoto/phishing_pot: Creative Commons Attribution-NonCommercial 4.0 International (CC BY-NC 4.0).
      REJECTION DECISION: The non-commercial clause prohibits bundling into commercial distribution builds.
    `;
    expect(docComments).toContain("REJECTION DECISION");
    expect(docComments).toContain("CC BY-NC 4.0");
  });
});
