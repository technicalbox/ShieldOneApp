import { describe, it, expect } from "vitest";
import {
  parseEmailContent,
  checkDisplayNameSpoofing,
  checkDomainTyposquatting,
  analyzeEmailSecurity,
} from "../analyzer";

describe("Stage 2.8 — Dedicated Email Security Subsystem", () => {
  // 1. Header parsing & unfolding
  it("parses RFC 5322 headers and handles unfolded multiline headers cleanly", () => {
    const rawEmail = `From: "State Bank of India Support" <alerts@sbi.co.in>
Subject: Important Notification Regarding
 Your Account Security
Return-Path: <bounce@sbi.co.in>
Received-SPF: pass (google.com: domain of alerts@sbi.co.in designates 192.0.2.1 as permitted sender)
Authentication-Results: mx.google.com;
 dkim=pass header.i=@sbi.co.in;
 dmarc=pass (p=REJECT sp=REJECT dis=NONE) header.from=sbi.co.in

Dear Customer, your quarterly account statement is ready for download in your online net banking portal.`;

    const { headers, body } = parseEmailContent(rawEmail);

    expect(headers.rawHeadersPresent).toBe(true);
    expect(headers.fromDisplayName).toBe("State Bank of India Support");
    expect(headers.fromAddress).toBe("alerts@sbi.co.in");
    expect(headers.fromDomain).toBe("sbi.co.in");
    expect(headers.subject).toBe("Important Notification Regarding Your Account Security");
    expect(headers.receivedSpf).toBe("pass");
    expect(headers.dkimResult).toBe("pass");
    expect(headers.dmarcResult).toBe("pass");
    expect(body).toContain("Dear Customer, your quarterly account statement");
  });

  // 2. Display Name / Friendly-From Spoofing
  it("detects friendly-from display name spoofing when brand is claimed on unrelated domain", () => {
    const spoofedEmail = `From: "PayPal Account Security" <security@mail-attacker-server99.xyz>
Subject: Unusual Sign-In Detected on Your Account
Return-Path: <attacker@mail-attacker-server99.xyz>

Please verify your login credentials immediately to secure your funds.`;

    const result = analyzeEmailSecurity(spoofedEmail);

    expect(result.hasRawHeaders).toBe(true);
    expect(result.senderAnalysis.isDisplayNameSpoofed).toBe(true);
    expect(result.senderAnalysis.spoofedBrandName).toBe("PayPal");
    expect(result.riskScore).toBeGreaterThanOrEqual(70);
    expect(result.verdict === "high" || result.verdict === "critical").toBe(true);
    expect(result.warningSigns.some((w) => w.includes("Display Name Spoofing"))).toBe(true);
  });

  // 3. Lookalike / Typosquatted Domain Detection
  it("detects typosquatted and lookalike sender domains imitating trusted services", () => {
    const typosquattedEmail = `From: "Customer Support" <alert@arnazon.com>
Subject: Order confirmation #123456

Thank you for your order.`;

    const result = analyzeEmailSecurity(typosquattedEmail);

    expect(result.senderAnalysis.isTyposquatted).toBe(true);
    expect(result.senderAnalysis.targetBrandDomain).toBe("amazon.com");
    expect(result.warningSigns.some((w) => w.includes("Lookalike / Typosquatted"))).toBe(true);
  });

  // 4. SPF/DKIM/DMARC Authentication Failures
  it("flags authentication failures when SPF and DKIM signatures fail", () => {
    const failedAuthEmail = `From: "HDFC Bank Alerts" <alerts@hdfcbank.com>
Subject: Transaction Alert
Received-SPF: fail (domain of alerts@hdfcbank.com does not designate sender IP)
Authentication-Results: mx.google.com; dkim=fail; dmarc=fail

Dear Customer, unauthorized transaction was blocked. Update your KYC now.`;

    const result = analyzeEmailSecurity(failedAuthEmail);

    expect(result.authentication.spf.passed).toBe(false);
    expect(result.authentication.dkim.passed).toBe(false);
    expect(result.authentication.dmarc.passed).toBe(false);
    expect(result.riskScore).toBeGreaterThanOrEqual(80);
    expect(result.verdict).toBe("critical");
    expect(result.warningSigns.some((w) => w.includes("SPF Authentication Failed"))).toBe(true);
  });

  // 5. Plain Body Without Headers (Explicit Limitations Contract)
  it("strictly reports limitation when user submits email body without raw headers", () => {
    const plainBodyOnly = `Dear customer, your SBI internet banking account has been temporarily disabled due to outdated KYC. Please visit http://sbi-netbanking-verify.xyz/login to submit your OTP and restore access.`;

    const result = analyzeEmailSecurity(plainBodyOnly);

    expect(result.hasRawHeaders).toBe(false);
    expect(result.limitations.some((lim) =>
      lim.includes("SPF, DKIM, and DMARC authentication could not be verified because raw email headers were not provided")
    )).toBe(true);
    expect(result.bodyAnalysis.hasCredentialHarvestingLure).toBe(true);
    expect(result.bodyAnalysis.extractedLinks).toContain("http://sbi-netbanking-verify.xyz/login");
  });

  // 6. Deceptive Anchor Link Text
  it("detects deceptive link text displaying legitimate URL but linking to malicious target", () => {
    const deceptiveEmail = `From: "Support" <support@company.com>
Subject: Document Shared
Received-SPF: pass

Please review the invoice at <a href="http://malicious-credential-stealer.com/login">https://paypal.com/invoice/99812</a>.`;

    const result = analyzeEmailSecurity(deceptiveEmail);

    expect(result.bodyAnalysis.mismatchedLinks.length).toBe(1);
    expect(result.bodyAnalysis.mismatchedLinks[0].text).toContain("https://paypal.com/invoice/99812");
    expect(result.bodyAnalysis.mismatchedLinks[0].actualUrl).toBe("http://malicious-credential-stealer.com/login");
    expect(result.warningSigns.some((w) => w.includes("Deceptive Link Text"))).toBe(true);
  });

  // 7. Legitimate Authentic Email Clean Pass
  it("passes legitimate authentic email with valid SPF and DKIM without false warnings", () => {
    const cleanEmail = `From: "Google Security" <no-reply@accounts.google.com>
Subject: Security alert for your Google Account
Return-Path: <bounce@accounts.google.com>
Received-SPF: pass
Authentication-Results: mx.google.com; dkim=pass; dmarc=pass

New sign-in from Chrome on Linux. If this was you, you don't need to do anything.`;

    const result = analyzeEmailSecurity(cleanEmail);

    expect(result.hasRawHeaders).toBe(true);
    expect(result.authentication.overallAuthPassed).toBe(true);
    expect(result.senderAnalysis.isDisplayNameSpoofed).toBe(false);
    expect(result.senderAnalysis.isTyposquatted).toBe(false);
    expect(result.warningSigns.length).toBe(0);
    expect(result.riskScore).toBe(0);
    expect(result.verdict).toBe("safe");
  });
});
