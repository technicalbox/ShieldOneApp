import { describe, expect, it } from "vitest";
import { extractEntitiesFromText } from "../extractor";

describe("OCR Entity Extractor", () => {
  it("extracts Indian phone numbers correctly", () => {
    const text = "Call +91 9876543210 immediately or 9123456789 to update KYC.";
    const entities = extractEntitiesFromText(text);
    expect(entities.phones).toContain("9876543210");
    expect(entities.phones).toContain("9123456789");
  });

  it("extracts suspicious URLs and domain names", () => {
    const text = "Your SBI account is blocked. Visit https://sbi-kyc-update.xyz/login or bit.ly/sbi-verify now.";
    const entities = extractEntitiesFromText(text);
    expect(entities.urls).toContain("https://sbi-kyc-update.xyz/login");
    expect(entities.urls).toContain("bit.ly/sbi-verify");
  });

  it("extracts Indian UPI handles and avoids normal emails", () => {
    const text = "Send money to merchant.pay@okhdfcbank or 9876543210@paytm. Contact support@company.com for questions.";
    const entities = extractEntitiesFromText(text);
    expect(entities.upiIds).toContain("merchant.pay@okhdfcbank");
    expect(entities.upiIds).toContain("9876543210@paytm");
    expect(entities.upiIds).not.toContain("support@company.com");
  });

  it("extracts amounts and IFSC codes", () => {
    const text = "₹2,50,000 credited to account. IFSC: SBIN0001234. Processing fee: Rs. 500.";
    const entities = extractEntitiesFromText(text);
    expect(entities.amounts).toContain("2,50,000");
    expect(entities.amounts).toContain("500");
    expect(entities.ifscCodes).toContain("SBIN0001234");
  });
});
