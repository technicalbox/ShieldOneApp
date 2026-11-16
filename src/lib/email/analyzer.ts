/**
 * ShieldOne Dedicated Email Security Subsystem.
 *
 * Provides dedicated inspection for email communications:
 * 1. RFC 5322 email header parsing (From, Return-Path, Authentication-Results, SPF, DKIM, DMARC).
 * 2. Friendly-from / display name spoofing detection (e.g. "PayPal Support" <attacker@evil.com>).
 * 3. Domain typosquatting detection using dnstwist-style permutation algorithms.
 * 4. Header-body consistency and anchor text vs destination URL mismatch detection.
 * 5. Strict honest limitations handling when raw RFC headers are omitted.
 */

export interface EmailHeaders {
  fromRaw?: string;
  fromDisplayName?: string;
  fromAddress?: string;
  fromDomain?: string;
  returnPath?: string;
  returnPathDomain?: string;
  replyTo?: string;
  subject?: string;
  receivedSpf?: "pass" | "fail" | "softfail" | "neutral" | "none" | "temperror" | "permerror";
  dkimResult?: "pass" | "fail" | "none" | "temperror" | "permerror";
  dmarcResult?: "pass" | "fail" | "none" | "temperror" | "permerror";
  authenticationResults?: string;
  rawHeadersPresent: boolean;
}

export interface EmailSecurityResult {
  hasRawHeaders: boolean;
  senderAnalysis: {
    displayName: string | null;
    emailAddress: string | null;
    senderDomain: string | null;
    isDisplayNameSpoofed: boolean;
    spoofedBrandName?: string;
    isTyposquatted: boolean;
    targetBrandDomain?: string;
    returnPathMismatch: boolean;
  };
  authentication: {
    spf: { status: string; passed: boolean };
    dkim: { status: string; passed: boolean };
    dmarc: { status: string; passed: boolean };
    overallAuthPassed: boolean;
  };
  bodyAnalysis: {
    extractedLinks: string[];
    mismatchedLinks: Array<{ text: string; actualUrl: string }>;
    hasCredentialHarvestingLure: boolean;
  };
  riskScore: number; // 0 to 100
  verdict: "safe" | "caution" | "suspicious" | "high" | "critical";
  verdictLabel: string;
  warningSigns: string[];
  limitations: string[];
  recommendations: string[];
}

const COMMON_BRAND_PATTERNS = [
  { name: "State Bank of India", aliases: ["sbi", "state bank"], legitDomains: ["sbi.co.in", "onlinesbi.sbi", "bank.sbi"] },
  { name: "HDFC Bank", aliases: ["hdfc", "hdfc bank"], legitDomains: ["hdfcbank.com"] },
  { name: "ICICI Bank", aliases: ["icici", "icici bank"], legitDomains: ["icicibank.com"] },
  { name: "PayPal", aliases: ["paypal", "paypal support", "paypal security"], legitDomains: ["paypal.com", "intl.paypal.com"] },
  { name: "Amazon", aliases: ["amazon", "amazon pay", "amazon support"], legitDomains: ["amazon.com", "amazon.in"] },
  { name: "Google", aliases: ["google", "google security", "gmail team"], legitDomains: ["google.com", "gmail.com"] },
  { name: "Microsoft", aliases: ["microsoft", "office 365", "outlook team"], legitDomains: ["microsoft.com", "office.com"] },
  { name: "Apple", aliases: ["apple", "icloud support", "apple id"], legitDomains: ["apple.com", "icloud.com"] },
  { name: "Netflix", aliases: ["netflix", "netflix support"], legitDomains: ["netflix.com"] },
];

/**
 * Parses raw RFC 5322 email string into headers and body.
 */
export function parseEmailContent(rawInput: string): { headers: EmailHeaders; body: string } {
  const normalized = rawInput.replace(/\r\n/g, "\n");
  
  // RFC 5322 header boundary is marked by double newline \n\n
  const headerBoundaryIndex = normalized.indexOf("\n\n");
  
  const hasHeaderClues =
    normalized.includes("From:") ||
    normalized.includes("Subject:") ||
    normalized.includes("Received:") ||
    normalized.includes("Return-Path:");

  if (!hasHeaderClues || headerBoundaryIndex === -1) {
    // Input is plain email body without headers
    return {
      headers: { rawHeadersPresent: false },
      body: rawInput.trim(),
    };
  }

  const headerText = normalized.slice(0, headerBoundaryIndex);
  const bodyText = normalized.slice(headerBoundaryIndex + 2).trim();

  // Parse unfolded header lines (handles RFC 5322 header continuation where lines start with space/tab)
  const headerLines: string[] = [];
  for (const line of headerText.split("\n")) {
    if (/^\s+/.test(line) && headerLines.length > 0) {
      headerLines[headerLines.length - 1] += " " + line.trim();
    } else if (line.trim().length > 0) {
      headerLines.push(line.trim());
    }
  }

  const headers: EmailHeaders = { rawHeadersPresent: true };

  for (const line of headerLines) {
    const colonIdx = line.indexOf(":");
    if (colonIdx === -1) continue;
    const name = line.slice(0, colonIdx).trim().toLowerCase();
    const value = line.slice(colonIdx + 1).trim();

    if (name === "from") {
      headers.fromRaw = value;
      // Match "Display Name" <user@domain.com> or user@domain.com
      const match = value.match(/^(?:"?([^"]*)"?\s*)?<([^>]+)>$/) || value.match(/^([^\s@]+@[^\s@]+)$/);
      if (match) {
        if (match[2]) {
          headers.fromDisplayName = match[1]?.trim() || "";
          headers.fromAddress = match[2].trim().toLowerCase();
        } else {
          headers.fromDisplayName = "";
          headers.fromAddress = match[1].trim().toLowerCase();
        }
        headers.fromDomain = headers.fromAddress.split("@")[1];
      }
    } else if (name === "return-path") {
      headers.returnPath = value.replace(/[<>]/g, "").trim().toLowerCase();
      headers.returnPathDomain = headers.returnPath.split("@")[1];
    } else if (name === "reply-to") {
      headers.replyTo = value.replace(/[<>]/g, "").trim().toLowerCase();
    } else if (name === "subject") {
      headers.subject = value;
    } else if (name === "received-spf") {
      const spfMatch = value.match(/^(pass|fail|softfail|neutral|none|temperror|permerror)\b/i);
      if (spfMatch) {
        headers.receivedSpf = spfMatch[1].toLowerCase() as any;
      }
    } else if (name === "authentication-results") {
      headers.authenticationResults = value;
      if (/dkim=pass\b/i.test(value)) headers.dkimResult = "pass";
      else if (/dkim=fail\b/i.test(value)) headers.dkimResult = "fail";

      if (/dmarc=pass\b/i.test(value)) headers.dmarcResult = "pass";
      else if (/dmarc=fail\b/i.test(value)) headers.dmarcResult = "fail";

      if (!headers.receivedSpf) {
        if (/spf=pass\b/i.test(value)) headers.receivedSpf = "pass";
        else if (/spf=fail\b/i.test(value)) headers.receivedSpf = "fail";
      }
    }
  }

  return { headers, body: bodyText };
}

/**
 * Detects dnstwist-style typosquatting permutations against known official brand domains.
 */
export function checkDomainTyposquatting(domain: string): { isTyposquatted: boolean; targetBrandDomain?: string } {
  const cleanDomain = domain.toLowerCase().trim();

  for (const brand of COMMON_BRAND_PATTERNS) {
    for (const legit of brand.legitDomains) {
      if (cleanDomain === legit || cleanDomain.endsWith(`.${legit}`)) {
        return { isTyposquatted: false };
      }

      const legitRoot = legit.split(".")[0];
      const domainRoot = cleanDomain.split(".")[0];

      // 1. Homoglyphs & Leetspeak substitution: e.g. 0 -> o, 1 -> l, rn -> m
      const normalizedDomainRoot = domainRoot
        .replace(/0/g, "o")
        .replace(/1/g, "l")
        .replace(/rn/g, "m")
        .replace(/vv/g, "w");

      if (normalizedDomainRoot === legitRoot && domainRoot !== legitRoot) {
        return { isTyposquatted: true, targetBrandDomain: legit };
      }

      // 2. Brand name embedded with hyphens or security keywords: e.g. paypal-security, sbi-verify
      if (
        (domainRoot.includes(`${legitRoot}-`) ||
          domainRoot.includes(`-${legitRoot}`) ||
          domainRoot.startsWith(legitRoot) ||
          domainRoot.endsWith(legitRoot)) &&
        domainRoot.length <= legitRoot.length + 10 &&
        !cleanDomain.endsWith(`.${legit}`)
      ) {
        return { isTyposquatted: true, targetBrandDomain: legit };
      }
    }
  }

  return { isTyposquatted: false };
}

/**
 * Checks for Display Name Spoofing / Friendly-From abuse.
 */
export function checkDisplayNameSpoofing(
  displayName: string | undefined,
  senderDomain: string | undefined
): { isSpoofed: boolean; spoofedBrandName?: string } {
  if (!displayName || !senderDomain) return { isSpoofed: false };

  const normDisplay = displayName.toLowerCase();
  for (const brand of COMMON_BRAND_PATTERNS) {
    const isBrandMentioned = brand.aliases.some((alias) => normDisplay.includes(alias));
    if (isBrandMentioned) {
      const isLegitDomain = brand.legitDomains.some(
        (legit) => senderDomain === legit || senderDomain.endsWith(`.${legit}`)
      );
      if (!isLegitDomain) {
        return { isSpoofed: true, spoofedBrandName: brand.name };
      }
    }
  }

  return { isSpoofed: false };
}

/**
 * Comprehensive Email Security Analyzer.
 */
export function analyzeEmailSecurity(input: string): EmailSecurityResult {
  const { headers, body } = parseEmailContent(input);

  const warningSigns: string[] = [];
  const limitations: string[] = [];
  const recommendations: string[] = [];

  let riskScore = 10;
  let hasCredentialLure = false;

  // 1. Sender Analysis
  let isDisplayNameSpoofed = false;
  let spoofedBrandName: string | undefined;
  let isTyposquatted = false;
  let targetBrandDomain: string | undefined;
  let returnPathMismatch = false;

  if (headers.rawHeadersPresent && headers.fromAddress && headers.fromDomain) {
    // Check display name spoofing
    const dispCheck = checkDisplayNameSpoofing(headers.fromDisplayName, headers.fromDomain);
    if (dispCheck.isSpoofed) {
      isDisplayNameSpoofed = true;
      spoofedBrandName = dispCheck.spoofedBrandName;
      riskScore += 45;
      warningSigns.push(
        `Display Name Spoofing: Sender calls themselves "${headers.fromDisplayName}", but the actual email address is on unrelated domain "${headers.fromDomain}".`
      );
    }

    // Check typosquatting on sender domain
    const typoCheck = checkDomainTyposquatting(headers.fromDomain);
    if (typoCheck.isTyposquatted) {
      isTyposquatted = true;
      targetBrandDomain = typoCheck.targetBrandDomain;
      riskScore += 40;
      warningSigns.push(
        `Lookalike / Typosquatted Sender Domain: "${headers.fromDomain}" imitates official domain "${targetBrandDomain}".`
      );
    }

    // Check Return-Path vs From alignment
    if (headers.returnPathDomain && headers.fromDomain !== headers.returnPathDomain) {
      returnPathMismatch = true;
      riskScore += 15;
      warningSigns.push(
        `Envelope Mismatch: Return-Path domain (${headers.returnPathDomain}) differs from From domain (${headers.fromDomain}).`
      );
    }
  }

  // 2. Authentication Checks (SPF, DKIM, DMARC)
  let spfPassed = headers.receivedSpf === "pass";
  let dkimPassed = headers.dkimResult === "pass";
  let dmarcPassed = headers.dmarcResult === "pass";

  if (headers.rawHeadersPresent) {
    if (headers.receivedSpf === "fail" || headers.receivedSpf === "softfail") {
      riskScore += 30;
      warningSigns.push(`SPF Authentication Failed: Origin server is not authorized to send mail for "${headers.fromDomain}".`);
    }
    if (headers.dkimResult === "fail") {
      riskScore += 30;
      warningSigns.push(`DKIM Verification Failed: Email signature was invalid or modified in transit.`);
    }
    if (headers.dmarcResult === "fail") {
      riskScore += 35;
      warningSigns.push(`DMARC Policy Failed: Sender domain alignment failed policy checks.`);
    }
  } else {
    // CRITICAL LIMITATION HONESTY: Raw headers were NOT provided!
    limitations.push(
      "SPF, DKIM, and DMARC authentication could not be verified because raw email headers were not provided. Analysis is based solely on message text and extracted links."
    );
  }

  // 3. Body & Link Analysis
  const urlRegex = /https?:\/\/[^\s<>"')]+/gi;
  const extractedLinks = body.match(urlRegex) || [];

  // Check for HTML link text mismatch: <a href="http://evil.com">http://paypal.com</a>
  const htmlAnchorRegex = /<a\s+[^>]*href=["']([^"']+)["'][^>]*>(.*?)<\/a>/gi;
  const mismatchedLinks: Array<{ text: string; actualUrl: string }> = [];
  let anchorMatch: RegExpExecArray | null;

  while ((anchorMatch = htmlAnchorRegex.exec(body)) !== null) {
    const actualUrl = anchorMatch[1];
    const anchorText = anchorMatch[2].trim();
    if (/https?:\/\//i.test(anchorText)) {
      const displayedUrl = anchorText.replace(/<[^>]+>/g, "").trim();
      if (!actualUrl.toLowerCase().startsWith(displayedUrl.toLowerCase().slice(0, 20))) {
        mismatchedLinks.push({ text: displayedUrl, actualUrl });
        riskScore += 40;
        warningSigns.push(`Deceptive Link Text: Displays "${displayedUrl}" but actually points to "${actualUrl}".`);
      }
    }
  }

  // Credential lure check in body
  if (
    /(?:verify|update|confirm|submit|share)\s+(?:your\s+)?(?:account|password|kyc|identity|login|credentials|otp|pin|cvv)/i.test(body) ||
    /(?:suspended|terminated|deactivated|disabled|blocked)/i.test(body)
  ) {
    hasCredentialLure = true;
    riskScore += 25;
    warningSigns.push("Urgent Credential Lure: Message claims account will be suspended unless action is taken.");
  }

  // Clean genuine pass: If raw headers are present, SPF/DKIM/DMARC passed, and no signs found
  if (headers.rawHeadersPresent && spfPassed && dkimPassed && warningSigns.length === 0) {
    riskScore = 0;
  }

  const finalScore = Math.min(100, Math.max(0, riskScore));

  let verdict: EmailSecurityResult["verdict"] = "safe";
  let verdictLabel = "Legitimate Email (Low Risk)";

  if (finalScore >= 80) {
    verdict = "critical";
    verdictLabel = "Critical Phishing Email Trap";
    recommendations.push("Do not click any links or download attachments from this email.");
    recommendations.push("Report this email as phishing to your security team or provider.");
    recommendations.push("Mark sender as blocked.");
  } else if (finalScore >= 60) {
    verdict = "high";
    verdictLabel = "High Risk Suspicious Email";
    recommendations.push("Do not click links or provide login credentials.");
    recommendations.push("Verify the communication through the service provider's official portal.");
  } else if (finalScore >= 40) {
    verdict = "suspicious";
    verdictLabel = "Suspicious Email Notice";
    recommendations.push("Exercise caution; confirm sender identity before taking action.");
  } else if (finalScore >= 20) {
    verdict = "caution";
    verdictLabel = "Cautionary Email";
    recommendations.push("Check the authentic sender address and avoid sharing personal data.");
  } else {
    recommendations.push("Maintain standard security hygiene.");
  }

  return {
    hasRawHeaders: headers.rawHeadersPresent,
    senderAnalysis: {
      displayName: headers.fromDisplayName || null,
      emailAddress: headers.fromAddress || null,
      senderDomain: headers.fromDomain || null,
      isDisplayNameSpoofed,
      spoofedBrandName,
      isTyposquatted,
      targetBrandDomain,
      returnPathMismatch,
    },
    authentication: {
      spf: { status: headers.receivedSpf || "not_checked", passed: spfPassed },
      dkim: { status: headers.dkimResult || "not_checked", passed: dkimPassed },
      dmarc: { status: headers.dmarcResult || "not_checked", passed: dmarcPassed },
      overallAuthPassed: spfPassed && (dkimPassed || dmarcPassed),
    },
    bodyAnalysis: {
      extractedLinks,
      mismatchedLinks,
      hasCredentialHarvestingLure: hasCredentialLure,
    },
    riskScore: finalScore,
    verdict,
    verdictLabel,
    warningSigns,
    limitations,
    recommendations,
  };
}
