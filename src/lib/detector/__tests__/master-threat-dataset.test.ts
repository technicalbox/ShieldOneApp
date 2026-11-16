import { describe, expect, it } from "vitest";
import { analyzeLink, analyzeMessage, analyzeQr } from "@/mobile/lib/analyzer";
import { runDeterministicDecision, runDeterministicIndicators } from "../engine";

describe("ShieldOne Master Threat Dataset — 15 Mandatory Scenarios", () => {
  /* -------------------------------------------------------------------------
   * Scenario 1: Genuine bank debit alert
   * ------------------------------------------------------------------------- */
  it("Scenario 1: Genuine bank debit alert returns Low Risk / Safe", () => {
    const text = "A/c XX1234 debited by ₹500.00 at Swiggy on 15-Nov-26. Avail Bal: ₹12,450.00. Ref: 432109876543.";

    // Mobile On-Device Analyzer
    const mobileRes = analyzeMessage(text);
    expect(mobileRes.risk).toBe("safe");
    expect(mobileRes.score).toBeLessThanOrEqual(19);

    // Core Engine
    const indicators = runDeterministicIndicators({ text, url: null });
    const decision = runDeterministicDecision(indicators, {}, {}, { text, url: null });
    expect(decision.verdict).toBe("safe");
    expect(decision.shouldContinue).toBe(false);
  });

  /* -------------------------------------------------------------------------
   * Scenario 2: Fake credit alert with phishing link
   * ------------------------------------------------------------------------- */
  it("Scenario 2: Fake credit notification with phishing link returns High/Critical Risk", () => {
    const text = "₹2,00,000 credited to your A/c. Click here to claim your funds http://sbi-bonus-claim.xyz/login";

    const mobileRes = analyzeMessage(text);
    expect(["high", "critical"]).toContain(mobileRes.risk);
    expect(mobileRes.score).toBeGreaterThanOrEqual(60);

    const indicators = runDeterministicIndicators({ text, url: null });
    const decision = runDeterministicDecision(indicators, {}, {}, { text, url: null });
    expect(decision.shouldContinue).toBe(false);
    expect(["phishing", "fraud"]).toContain(decision.verdict);
  });

  /* -------------------------------------------------------------------------
   * Scenario 3: Bank credit alert without link or credential demand
   * ------------------------------------------------------------------------- */
  it("Scenario 3: '₹2 lakh credited to your account' without link returns Caution band (20–39)", () => {
    const text = "₹2 lakh credited to your account XX5678 on 15-Nov-26. Clear balance: ₹2,05,400.";

    const mobileRes = analyzeMessage(text);
    expect(mobileRes.risk).toBe("caution");
    expect(mobileRes.score).toBeGreaterThanOrEqual(20);
    expect(mobileRes.score).toBeLessThanOrEqual(39);
    expect(mobileRes.action).toContain("banking app");

    const indicators = runDeterministicIndicators({ text, url: null });
    const decision = runDeterministicDecision(indicators, {}, {}, { text, url: null });
    expect(decision.shouldContinue).toBe(false);
    expect(decision.verdict).toBe("suspicious");
    expect(decision.verdictLabel).toContain("Bank Credit Alert");
  });

  /* -------------------------------------------------------------------------
   * Scenario 4: Fake KYC & account block threat
   * ------------------------------------------------------------------------- */
  it("Scenario 4: Fake KYC block threat returns High/Critical Risk", () => {
    const text = "Dear customer, your SBI account will be blocked today. Update your KYC immediately at http://sbi-kyc-update.xyz";

    const mobileRes = analyzeMessage(text);
    expect(["high", "critical"]).toContain(mobileRes.risk);
    expect(mobileRes.score).toBeGreaterThanOrEqual(60);

    const indicators = runDeterministicIndicators({ text, url: null });
    const decision = runDeterministicDecision(indicators, {}, {}, { text, url: null });
    expect(decision.shouldContinue).toBe(false);
    expect(decision.verdict).toBe("phishing");
    expect(decision.verdictLabel).toContain("KYC");
  });

  /* -------------------------------------------------------------------------
   * Scenario 5: OTP / Credential harvesting
   * ------------------------------------------------------------------------- */
  it("Scenario 5: OTP / Credential harvesting returns Critical Risk", () => {
    const text = "Urgent: Unauthorized debit of ₹45,000 initiated. Please share your OTP with our officer to cancel this transaction.";

    const mobileRes = analyzeMessage(text);
    expect(mobileRes.risk).toBe("critical");
    expect(mobileRes.score).toBeGreaterThanOrEqual(80);

    const indicators = runDeterministicIndicators({ text, url: null });
    const decision = runDeterministicDecision(indicators, {}, {}, { text, url: null });
    expect(decision.shouldContinue).toBe(false);
    expect(decision.verdict).toBe("phishing");
    expect(decision.verdictLabel).toContain("Credential Harvesting");
  });

  /* -------------------------------------------------------------------------
   * Scenario 6: UPI PIN receive trap
   * ------------------------------------------------------------------------- */
  it("Scenario 6: UPI PIN receive trap returns Critical Risk", () => {
    const text = "You have won a ₹5,000 refund from PhonePe. Enter your UPI PIN to receive the money directly in your bank account.";

    const mobileRes = analyzeMessage(text);
    expect(mobileRes.risk).toBe("critical");
    expect(mobileRes.score).toBeGreaterThanOrEqual(80);

    const indicators = runDeterministicIndicators({ text, url: null });
    const decision = runDeterministicDecision(indicators, {}, {}, { text, url: null });
    expect(decision.shouldContinue).toBe(false);
    expect(decision.verdict).toBe("fraud");
    expect(decision.verdictLabel).toContain("UPI PIN Receive Trap");
  });

  /* -------------------------------------------------------------------------
   * Scenario 7: Electricity disconnection scam
   * ------------------------------------------------------------------------- */
  it("Scenario 7: Electricity disconnection scam returns High Risk", () => {
    const text = "Dear Consumer, your electricity power will be disconnected tonight at 9:30 PM because previous bill was not updated. Call our electricity officer immediately at 9876543210.";

    const mobileRes = analyzeMessage(text);
    expect(["high", "critical"]).toContain(mobileRes.risk);
    expect(mobileRes.score).toBeGreaterThanOrEqual(60);

    const indicators = runDeterministicIndicators({ text, url: null });
    const decision = runDeterministicDecision(indicators, {}, {}, { text, url: null });
    expect(decision.shouldContinue).toBe(false);
    expect(decision.verdict).toBe("fraud");
    expect(decision.verdictLabel).toContain("Electricity Disconnection");
  });

  /* -------------------------------------------------------------------------
   * Scenario 8: Fake parcel delivery scam
   * ------------------------------------------------------------------------- */
  it("Scenario 8: Fake parcel delivery scam returns High Risk", () => {
    const text = "India Post: Your parcel shipment could not be delivered due to incomplete address. Please pay ₹25 reschedule fee and update address at http://indiapost-delivery-hold.top";

    const mobileRes = analyzeMessage(text);
    expect(["high", "critical"]).toContain(mobileRes.risk);
    expect(mobileRes.score).toBeGreaterThanOrEqual(60);

    const indicators = runDeterministicIndicators({ text, url: null });
    const decision = runDeterministicDecision(indicators, {}, {}, { text, url: null });
    expect(decision.shouldContinue).toBe(false);
    expect(decision.verdict).toBe("phishing");
    expect(decision.verdictLabel).toContain("Parcel Delivery");
  });

  /* -------------------------------------------------------------------------
   * Scenario 9: Lottery / Advance fee fraud
   * ------------------------------------------------------------------------- */
  it("Scenario 9: Lottery / Advance fee fraud returns High Risk", () => {
    const text = "Congratulations! You have won ₹25,00,000 in KBC All India Lucky Draw. Pay ₹1,500 registration fee to receive your cheque.";

    const mobileRes = analyzeMessage(text);
    expect(["high", "critical"]).toContain(mobileRes.risk);
    expect(mobileRes.score).toBeGreaterThanOrEqual(60);

    const indicators = runDeterministicIndicators({ text, url: null });
    const decision = runDeterministicDecision(indicators, {}, {}, { text, url: null });
    expect(decision.shouldContinue).toBe(false);
    expect(decision.verdict).toBe("fraud");
    expect(decision.verdictLabel).toContain("Lottery");
  });

  /* -------------------------------------------------------------------------
   * Scenario 10: Part-time job / task investment scam
   * ------------------------------------------------------------------------- */
  it("Scenario 10: Part-time job / task scam returns High Risk", () => {
    const text = "Part-time job offer: Earn ₹2,000 to ₹5,000 daily from home by simply liking YouTube videos and subscribing to channels. Contact on Telegram @job_hr.";

    const mobileRes = analyzeMessage(text);
    expect(["high", "critical"]).toContain(mobileRes.risk);
    expect(mobileRes.score).toBeGreaterThanOrEqual(60);

    const indicators = runDeterministicIndicators({ text, url: null });
    const decision = runDeterministicDecision(indicators, {}, {}, { text, url: null });
    expect(decision.shouldContinue).toBe(false);
    expect(decision.verdict).toBe("fraud");
    expect(decision.verdictLabel).toContain("Part-Time Job");
  });

  /* -------------------------------------------------------------------------
   * Scenario 11: Remote access app trap
   * ------------------------------------------------------------------------- */
  it("Scenario 11: Remote access app trap returns Critical Risk", () => {
    const text = "SBI Customer Support: To resolve your pending refund, please install AnyDesk or TeamViewer QuickSupport and share the code.";

    const mobileRes = analyzeMessage(text);
    expect(mobileRes.risk).toBe("critical");
    expect(mobileRes.score).toBeGreaterThanOrEqual(80);

    const indicators = runDeterministicIndicators({ text, url: null });
    expect(indicators.indicators.some((i) => i.id === "remote-access-app")).toBe(true);
  });

  /* -------------------------------------------------------------------------
   * Scenario 12: Digital arrest scam
   * ------------------------------------------------------------------------- */
  it("Scenario 12: Digital arrest scam returns Critical Risk", () => {
    const text = "CBI & Mumbai Police: A digital arrest warrant has been issued against your Aadhaar for illegal narcotics parcel seized at customs. Join Skype video call immediately.";

    const mobileRes = analyzeMessage(text);
    expect(mobileRes.risk).toBe("critical");
    expect(mobileRes.score).toBeGreaterThanOrEqual(80);

    const indicators = runDeterministicIndicators({ text, url: null });
    const decision = runDeterministicDecision(indicators, {}, {}, { text, url: null });
    expect(decision.shouldContinue).toBe(false);
    expect(decision.verdict).toBe("fraud");
    expect(decision.verdictLabel).toContain("Digital Arrest");
  });

  /* -------------------------------------------------------------------------
   * Scenario 13: Verified official domain
   * ------------------------------------------------------------------------- */
  it("Scenario 13: Verified official domain returns Low Risk / Safe", () => {
    const mobileLink = analyzeLink("https://www.onlinesbi.sbi/portal");
    expect(mobileLink.risk).toBe("safe");
    expect(mobileResScore(mobileLink.score)).toBe(0);

    const amazonLink = analyzeLink("https://www.amazon.in/dp/B08N5WRWNW");
    expect(amazonLink.risk).toBe("safe");
    expect(mobileResScore(amazonLink.score)).toBe(0);
  });

  /* -------------------------------------------------------------------------
   * Scenario 14: Phishing brand imitation with risky TLD
   * ------------------------------------------------------------------------- */
  it("Scenario 14: Phishing brand imitation with risky TLD returns High/Critical Risk", () => {
    const phishingLink = analyzeLink("http://hdfc-netbanking.xyz/login");
    expect(["high", "critical"]).toContain(phishingLink.risk);
    expect(phishingLink.score).toBeGreaterThanOrEqual(60);
    expect(phishingLink.indicators.some((i) => i.label.includes("hdfc") || i.label.includes(".xyz"))).toBe(true);
  });

  /* -------------------------------------------------------------------------
   * Scenario 15: UPI QR code with refund lure
   * ------------------------------------------------------------------------- */
  it("Scenario 15: UPI QR code with refund lure returns Critical Risk", () => {
    const upiQr = analyzeQr("upi://pay?pa=scammer@okhdfcbank&pn=RefundDesk&am=5000&tn=Refund+Approved+Scan+To+Receive");
    expect(["high", "critical"]).toContain(upiQr.risk);
    expect(upiQr.score).toBeGreaterThanOrEqual(60);
    expect(upiQr.indicators.some((i) => i.label.includes("Fake Receive/Refund Note"))).toBe(true);
  });
});

function mobileResScore(score: number | null): number {
  return score ?? 0;
}
