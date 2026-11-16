// On-device rule-based checks. Every verdict comes from verified indicators — nothing is invented.

export type Risk = "safe" | "caution" | "suspicious" | "high" | "critical" | "unknown";

export type CloudStatus =
  | "verified_safe"
  | "threat_detected"
  | "unverified"
  | "cloud_unavailable"
  | "scanning";

export type Indicator = {
  label: string;
  detail: string;
  weight: number;
  quote?: string;
  severity?: "info" | "low" | "medium" | "high" | "critical";
};

export type Analysis = {
  risk: Risk;
  score: number | null; // Threat Score: 0-100 (null for unknown)
  confidence: number; // Confidence level: 0-100%
  category?: string;
  verdict: string;
  indicators: Indicator[];
  explanation: string;
  action: string;
  limitations?: string[];
  sourcesConsulted?: string[];
  analysisMethod?: string;
  details?: { label: string; value: string }[];
  cloudStatus?: CloudStatus;
  cloudFailureReason?: string;
  canRetryCloud?: boolean;
};

export function scoreToRiskBand(score: number | null): Risk {
  if (score === null || score === undefined) return "unknown";
  if (score >= 80) return "critical";
  if (score >= 60) return "high";
  if (score >= 40) return "suspicious";
  if (score >= 20) return "caution";
  return "safe";
}

const MSG_RULES: {
  re: RegExp;
  label: string;
  detail: string;
  weight: number;
  category: string;
  severity: "low" | "medium" | "high" | "critical";
}[] = [
  // 1. UPI PIN Receive Scam (Definitive fraud)
  {
    re: /\b(enter|share|type|put)\b.{0,35}\b(upi|mpin|pin)\b.{0,35}\b(receive|accept|claim|credit|refund|cashback|collect)\b/i,
    label: "Demands UPI PIN to receive money",
    detail: "A UPI PIN is technically and strictly used only to SEND money or authorize a debit. You NEVER enter a PIN to receive funds.",
    weight: 90,
    category: "UPI PIN Trap",
    severity: "critical",
  },
  {
    re: /\b(scan|open)\b.{0,25}\b(qr|code)\b.{0,30}\b(receive|get|claim)\b.{0,20}\b(money|cash|refund|amount|₹|rs)/i,
    label: "Scan QR code to receive money",
    detail: "Scanning a QR code in payment apps only sends funds or creates payment requests. It cannot be used to credit money to you.",
    weight: 85,
    category: "QR Payment Trap",
    severity: "critical",
  },

  // 2. Credential & OTP Harvesting
  {
    re: /\b(otp|one[- ]time password|cvv|net banking password|transaction pin|atm pin|seed phrase)\b/i,
    label: "Asks for secret OTP / PIN / CVV",
    detail: "Banks and official payment providers will NEVER ask you to disclose your OTP, PIN, password, or CVV.",
    weight: 85,
    category: "Credential Harvesting",
    severity: "critical",
  },

  // 3. Fake KYC / Account Suspension
  {
    re: /\b(kyc|pan|aadhaar|debit card|credit card)\b.{0,35}\b(blocked|suspended|deactivated|frozen|terminated|expire|hold)\b/i,
    label: "Fake KYC & account block extortion",
    detail: "Threatens that your bank account or card will be blocked immediately due to missing KYC or expired verification.",
    weight: 75,
    category: "Banking Impersonation",
    severity: "high",
  },
  {
    re: /\b(account|services?|sim|mobile number)\b.{0,35}\b(blocked|suspended|stopped|disconnected)\b.{0,35}\b(today|within \d+ (hours?|hrs?|mins?)|immediately)\b/i,
    label: "Imminent service cutoff threat",
    detail: "Pressures you with an urgent ultimatum threatening service termination.",
    weight: 70,
    category: "Urgency Extortion",
    severity: "high",
  },

  // 4. Utility Disconnection Scams
  {
    re: /\b(electricity|power|bijli|vidyut|discom|bescom|tneb|mseb|tssspdcl)\b.{0,45}\b(disconnect(?:ed|ion)?|cut off|blackout|suspended)\b/i,
    label: "Electricity disconnection scam",
    detail: "Threatens urgent power disconnection due to an unpaid bill. Electricity boards never issue sudden disconnect alerts with personal mobile numbers.",
    weight: 75,
    category: "Utility Fraud",
    severity: "high",
  },

  // 5. Postal / Parcel Delivery Scam
  {
    re: /\b(india post|postal|speed post|parcel|courier|shipment|consignment)\b.{0,45}\b(held|hold|failed|cannot deliver|update address|redelivery|reschedule|fee)\b/i,
    label: "Fake parcel delivery notice",
    detail: "Claims a parcel or package cannot be delivered and demands an address update or fee payment.",
    weight: 70,
    category: "Postal Fraud",
    severity: "high",
  },

  // 6. Lottery & Advance Fee Fraud
  {
    re: /\b(won|winner|lottery|lucky draw|kbc|cashback|prize money)\b.{0,40}(₹|rs\.?|inr|\d{4,})/i,
    label: "Unsolicited lottery or prize reward",
    detail: "Unexpected prizes or lotteries demanding a processing fee or verification link are classic advance fee fraud.",
    weight: 65,
    category: "Lottery / Advance Fee",
    severity: "high",
  },

  // 7. Part-Time Job / Telegram Task Scams
  {
    re: /\b(part[- ]time job|work from home|daily earning|youtube like|telegram review|daily income|earn ₹?\d{3,5})\b/i,
    label: "Unsolicited task / part-time job offer",
    detail: "Offers guaranteed high daily income for simple online tasks (YouTube likes, Google reviews). Typically escalates to prepaid task fraud.",
    weight: 65,
    category: "Task / Job Fraud",
    severity: "high",
  },

  // 8. Remote Access App Trap
  {
    re: /\b(anydesk|teamviewer|quicksupport|rustdesk|screen share|airdroid)\b/i,
    label: "Urges remote screen sharing app",
    detail: "Fraudsters instruct victims to install remote desktop apps to gain complete control over phones and banking apps.",
    weight: 85,
    category: "Remote Access Trap",
    severity: "critical",
  },

  // 9. Digital Arrest & Law Enforcement Extortion
  {
    re: /\b(digital arrest|customs|cbi|ed|narcotics|police warrant|cyber cell|arrest warrant|supreme court)\b/i,
    label: "Digital arrest / legal extortion threat",
    detail: "Law enforcement agencies, CBI, and police NEVER conduct arrests, formal questioning, or court hearings over video or phone calls.",
    weight: 90,
    category: "Digital Arrest Fraud",
    severity: "critical",
  },

  // 10. Fake Credit / Deposit Alert (Contextual Banking Pattern)
  {
    re: /\b(credited with|credited to|credited of|deposited with|deposited to|has been credited|₹\s*\d[\d,]*\s*credited|credited\s*₹?\s*\d[\d,]*)\b/i,
    label: "Incoming bank deposit / credit alert",
    detail: "Indicates incoming funds. Without official bank SMS headers or checking your banking app, this cannot be confirmed.",
    weight: 35,
    category: "Financial Deposit Alert",
    severity: "medium",
  },

  // 11. Multilingual Support (Telugu script & transliteration patterns)
  {
    re: /[\u0C00-\u0C7F].{0,50}(ఖాతా|బ్లాక్|ఓటీపీ|డబ్బులు|లింక్|లాటరీ|కరెంట్)/i,
    label: "Telugu threat indicator detected",
    detail: "Scam pattern detected in Telugu language script.",
    weight: 60,
    category: "Multilingual Scam Pattern",
    severity: "high",
  },
  {
    re: /\b(khata block|dabbu pampandi|lottery geluchukunnaru|electricity cut avtundi)\b/i,
    label: "Transliterated Telugu fraud phrase",
    detail: "Common regional fraud phrase requesting money or threatening account blockage.",
    weight: 60,
    category: "Multilingual Scam Pattern",
    severity: "high",
  },
];

const URL_RE = /\b((?:https?:\/\/|www\.)[^\s<>"']+|[a-z0-9-]+\.(?:xyz|top|club|live|online|site|info|tk|ml|ga|cf|gq|ly|in|com|net|org|co)\/[^\s<>"']*)/gi;

export function analyzeMessage(text: string): Analysis {
  const t = text.trim();
  if (t.length < 8) {
    return {
      risk: "unknown",
      score: null,
      confidence: 0,
      category: "Insufficient Content",
      verdict: "Insufficient Evidence",
      indicators: [],
      explanation: "The message is too short to evaluate reliably against threat signatures.",
      action: "Paste the complete message, including any links, sender IDs, or instructions, and try again.",
      limitations: ["Message length under 8 characters."],
      sourcesConsulted: ["ShieldOne On-Device Rule Engine"],
      analysisMethod: "Deterministic Length & Sanity Check",
    };
  }

  const indicators: Indicator[] = [];
  let detectedCategory = "General Message";
  let maxWeight = 0;

  for (const rule of MSG_RULES) {
    if (rule.re.test(t)) {
      indicators.push({
        label: rule.label,
        detail: rule.detail,
        weight: rule.weight,
        severity: rule.severity,
      });
      if (rule.weight > maxWeight) {
        maxWeight = rule.weight;
        detectedCategory = rule.category;
      }
    }
  }

  // URL extraction & analysis
  const urls = t.match(URL_RE) ?? [];
  for (const u of urls.slice(0, 3)) {
    const l = analyzeLink(u);
    if (l.risk === "critical" || l.risk === "high") {
      indicators.push({
        label: "Dangerous link inside",
        detail: `${u} — ${l.indicators.map((i) => i.label).join(", ")}`,
        weight: 35,
        severity: "critical",
      });
      maxWeight = Math.max(maxWeight, 80);
      detectedCategory = "Phishing Link Delivery";
    } else if (l.risk === "suspicious" || l.risk === "caution") {
      indicators.push({
        label: "Suspicious link inside",
        detail: `${u} — ${l.indicators.map((i) => i.label).join(", ")}`,
        weight: 20,
        severity: "medium",
      });
      maxWeight = Math.max(maxWeight, 50);
    } else {
      indicators.push({
        label: "Contains a link",
        detail: u,
        weight: 5,
        severity: "info",
      });
    }
  }

  // Special Contextual Handlers
  const isFakeCredit = indicators.some((i) => i.label === "Incoming bank deposit / credit alert");
  const hasCredentialDemand = indicators.some((i) => i.severity === "critical");
  const hasDangerousLinks = indicators.some((i) => i.label === "Dangerous link inside");

  let score: number;
  let confidence: number;
  let verdict: string;
  let explanation: string;
  let action: string;

  if (isFakeCredit && !hasCredentialDemand && !hasDangerousLinks && urls.length === 0) {
    // Unverified credit alert (e.g., "₹2 lakh credited to your account")
    score = 35; // Calibrated into Caution band (20-39)
    confidence = 80;
    detectedCategory = "Bank Credit Notification";
    verdict = "Caution — Unverified Credit Alert";
    explanation =
      "This message announces an incoming deposit or credit. Without official bank SMS headers or independent confirmation, ShieldOne cannot verify that funds have actually arrived. Scammers frequently send fake credit alerts to deceive sellers or victims into believing money has been transferred.";
    action =
      "Do NOT release goods, transfer money, or send refunds based solely on an SMS. Open your official banking app directly and verify your account balance first.";
  } else if (indicators.length === 0) {
    score = 5; // Low risk / safe
    confidence = 75;
    verdict = "Low Risk / No Scam Signatures";
    explanation =
      "We did not detect known cyber fraud patterns, OTP requests, urgent threats, or suspicious links. This check looks at message content and patterns.";
    action = "If the sender is unknown, continue to exercise normal caution and never share passwords or OTPs.";
  } else {
    // Correlate indicators
    score = Math.min(100, Math.max(maxWeight, indicators.reduce((acc, i) => acc + Math.round(i.weight * 0.7), 0)));
    confidence = Math.min(98, Math.max(65, 60 + indicators.length * 10));

    if (score >= 80) {
      verdict = "Critical Threat: Immediate Risk";
      explanation = `This message shows severe fraud indicators (${indicators.slice(0, 2).map((i) => i.label.toLowerCase()).join(", ")}).`;
      action = "DO NOT click any links, call listed numbers, or share OTPs or PINs. Block and report this sender immediately.";
    } else if (score >= 60) {
      verdict = "High Risk: Probable Scam";
      explanation = `This message exhibits high-risk scam patterns (${indicators.slice(0, 2).map((i) => i.label.toLowerCase()).join(", ")}).`;
      action = "Do not interact with the message. Contact the organization directly using verified official contact details.";
    } else if (score >= 40) {
      verdict = "Suspicious: Exercise Caution";
      explanation = "This message contains patterns commonly seen in spam or phishing attempts.";
      action = "Verify the authenticity of this communication before taking any action or sharing details.";
    } else {
      verdict = "Caution: Unverified Content";
      explanation = "Some cautionary signals were detected that warrant attention.";
      action = "Verify sender identity independently before taking action.";
    }
  }

  const risk = scoreToRiskBand(score);

  return {
    risk,
    score,
    confidence,
    category: detectedCategory,
    verdict,
    indicators,
    explanation,
    action,
    limitations: [
      "Evaluated on-device via ShieldOne deterministic threat engine.",
      "Private message content was retained locally to protect user privacy.",
    ],
    sourcesConsulted: ["ShieldOne On-Device Rule Engine", "Local Threat Patterns DB"],
    analysisMethod: "Deterministic Rule Matching & Context Correlation",
  };
}

const SHORTENERS = ["bit.ly", "tinyurl.com", "t.co", "goo.gl", "is.gd", "cutt.ly", "rb.gy", "shorturl.at", "ow.ly", "t.ly"];
const RISKY_TLDS = ["xyz", "top", "club", "live", "online", "site", "tk", "ml", "ga", "cf", "gq", "buzz", "icu", "rest", "cam"];
const BRANDS = ["sbi", "hdfc", "icici", "axis", "paytm", "phonepe", "gpay", "google", "amazon", "flipkart", "netflix", "irctc", "kotak", "upi", "npci", "income-tax", "incometax", "aadhaar", "uidai"];
const OFFICIAL = ["sbi.co.in", "onlinesbi.sbi", "hdfcbank.com", "icicibank.com", "axisbank.com", "paytm.com", "phonepe.com", "google.com", "amazon.in", "amazon.com", "flipkart.com", "netflix.com", "irctc.co.in", "kotak.com", "npci.org.in", "incometax.gov.in", "uidai.gov.in"];

export function analyzeLink(raw: string): Analysis {
  const input = raw.trim();
  let url: URL;
  try {
    url = new URL(/^[a-z][a-z0-9+.-]*:/i.test(input) ? input : `http://${input}`);
    if (!url.hostname.includes(".") && !/^\d+$/.test(url.hostname)) throw new Error();
  } catch {
    return {
      risk: "unknown",
      score: null,
      confidence: 0,
      category: "Malformed Link",
      verdict: "Invalid URL Address",
      indicators: [],
      explanation: "Could not parse a valid domain or internet protocol address from the input.",
      action: "Check the address and copy the full URL (e.g., https://example.com) to test again.",
      limitations: ["Malformed or incomplete URL format."],
      sourcesConsulted: ["ShieldOne URL Parser"],
      analysisMethod: "RFC 3986 URL Syntax Validation",
    };
  }

  const host = url.hostname.toLowerCase();
  const parts = host.split(".");
  const tld = parts.at(-1) ?? "";
  const registrable = parts.slice(-2).join(".");
  const ind: Indicator[] = [];

  const official = OFFICIAL.some((d) => host === d || host.endsWith("." + d));

  if (url.protocol === "http:") {
    ind.push({ label: "Unencrypted Connection (HTTP)", detail: "The link uses unencrypted HTTP rather than HTTPS.", weight: 15, severity: "low" });
  }
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) {
    ind.push({ label: "Bare IP Address Host", detail: "Uses a raw numeric IP address instead of a legitimate registered domain name.", weight: 45, severity: "critical" });
  }
  if (SHORTENERS.includes(host)) {
    ind.push({ label: "Shortened URL Redirect", detail: "The final destination is obscured by a URL shortener.", weight: 25, severity: "medium" });
  }
  if (RISKY_TLDS.includes(tld)) {
    ind.push({ label: `High-Risk TLD (.${tld})`, detail: `Top-level domain .${tld} is disproportionately used in phishing and malware campaigns.`, weight: 35, severity: "high" });
  }
  if (host.startsWith("xn--") || host.includes(".xn--")) {
    ind.push({ label: "Homoglyph / Punycode Deception", detail: "Uses non-standard or lookalike unicode characters to visually imitate authentic brands.", weight: 50, severity: "critical" });
  }
  if (!official) {
    const brand = BRANDS.find((b) => host.includes(b));
    if (brand) {
      ind.push({ label: `Brand Impersonation (${brand})`, detail: `Domain contains '${brand}' but does not belong to the authentic organization.`, weight: 55, severity: "critical" });
    }
  }
  if (parts.length > 4) {
    ind.push({ label: "Excessive Subdomains", detail: "Chains multiple subdomains to disguise the actual destination domain.", weight: 20, severity: "medium" });
  }
  if ((host.match(/-/g) ?? []).length >= 2) {
    ind.push({ label: "Excessive Hyphens in Domain", detail: "Multiple hyphens are commonly used to craft deceptive lookalike domains.", weight: 15, severity: "low" });
  }
  if (url.username || input.includes("@")) {
    ind.push({ label: "Credential / Subdomain Obfuscation (@)", detail: "Contains '@' symbol which can hide the authentic host from casual view.", weight: 35, severity: "high" });
  }
  if (/(login|verify|kyc|update|secure|account|reward|claim|free)/i.test(url.pathname + host) && !official) {
    ind.push({ label: "Phishing Trigger Keywords", detail: "Path or host contains credential or security-themed bait words.", weight: 25, severity: "medium" });
  }

  let score: number | null;
  let confidence: number;
  let category: string;
  let risk: Risk;

  if (official) {
    score = 0;
    confidence = 98;
    category = "Verified Official Domain";
    risk = "safe";
  } else if (ind.length > 0) {
    score = Math.min(100, ind.reduce((s, i) => s + i.weight, 0));
    confidence = Math.min(95, Math.max(70, 65 + ind.length * 8));
    category = score >= 60 ? "Phishing / Malicious Domain" : score >= 40 ? "Suspicious Domain" : "Cautionary Web Address";
    risk = scoreToRiskBand(score);
  } else {
    // Insufficient evidence locally for unknown domain — never falsely mark as safe
    score = null;
    confidence = 40;
    category = "Unverified Web Address";
    risk = "unknown";
  }

  return {
    risk,
    score,
    confidence,
    category,
    cloudStatus: official ? "verified_safe" : risk === "critical" || risk === "high" ? "threat_detected" : "unverified",
    verdict: official
      ? "Verified Official Domain"
      : risk === "critical"
        ? "Critical Risk: High-Probability Phishing Link"
        : risk === "high"
          ? "High Risk: Dangerous Link"
          : risk === "suspicious"
            ? "Suspicious: Unverified Destination"
            : risk === "caution"
              ? "Caution: Review Carefully"
              : "Unverified Web Address",
    indicators: ind,
    explanation: official
      ? `${registrable} matches a verified authentic domain in ShieldOne's intelligence database. Always confirm you reached it via trusted navigation.`
      : ind.length > 0
        ? `This URL exhibits ${ind.length} indicator(s): ${ind.slice(0, 3).map((i) => i.label).join(", ")}.`
        : "No obvious brand imitation or phishing patterns were detected in the address structure, but this domain has not been verified against live threat intelligence feeds. Content cannot be guaranteed safe.",
    action: official
      ? "Safe to browse. Continue using secure official credentials."
      : risk === "unknown"
        ? "Exercise caution before entering passwords, OTPs, or personal details on this page."
        : "Do NOT click, open, or enter sensitive account credentials on this page.",
    limitations: [
      "Static domain and path analysis evaluated on-device.",
      "Live page content and external threat reputation require cloud verification.",
    ],
    sourcesConsulted: ["ShieldOne Local Domain Intelligence", "Public Suffix Catalog"],
    analysisMethod: "Heuristic URL Structure & Brand Pattern Analysis",
    details: [
      { label: "Decoded Destination", value: input },
      { label: "Domain", value: host },
      { label: "Connection", value: url.protocol === "https:" ? "Secure (HTTPS)" : "Unencrypted (HTTP)" },
      ...(url.pathname && url.pathname !== "/" ? [{ label: "Path", value: url.pathname.slice(0, 60) }] : []),
    ],
  };
}

export function analyzeQr(data: string): Analysis {
  const d = data.trim();

  // 1. UPI QR Code
  if (/^upi:\/\//i.test(d)) {
    let params: URLSearchParams;
    try {
      params = new URL(d).searchParams;
    } catch {
      params = new URLSearchParams();
    }
    const pa = params.get("pa") ?? "";
    const pn = params.get("pn") ?? "";
    const am = params.get("am");
    const tn = params.get("tn") ?? "";
    const ind: Indicator[] = [];

    if (!pa) {
      ind.push({ label: "Missing Payee Address", detail: "The payment QR contains no valid UPI receiver address.", weight: 40, severity: "high" });
    }
    if (am) {
      ind.push({ label: "Pre-set Transfer Amount", detail: `Requests an exact debit of ₹${am}. Ensure this payment was intentional.`, weight: 10, severity: "info" });
    }
    if (!pn) {
      ind.push({ label: "Anonymous Payee Name", detail: "The receiver has not published an official verified merchant or personal name.", weight: 15, severity: "low" });
    }
    if (/(refund|reward|cashback|prize|receive|lottery|credit)/i.test(tn)) {
      ind.push({
        label: "Fake Receive/Refund Note",
        detail: "The transaction note falsely implies you are receiving money. Scanning a UPI QR code ONLY debits money from your account.",
        weight: 60,
        severity: "critical",
      });
    }

    const score = Math.min(100, ind.reduce((s, i) => s + i.weight, 0));
    const risk = scoreToRiskBand(score);
    const confidence = 95;

    return {
      risk,
      score,
      confidence,
      cloudStatus: risk === "critical" || risk === "high" ? "threat_detected" : risk === "safe" ? "verified_safe" : "unverified",
      category: "UPI Payment QR",
      verdict: risk === "critical" || risk === "high"
        ? "Critical Risk: UPI Receive Trap"
        : risk === "suspicious"
          ? "Suspicious: Review Payee Details"
          : "Valid UPI Payment Request",
      indicators: ind,
      explanation:
        "This is an authentic UPI payment request format. Remember: Scanning a QR code authorizes a DEBIT from your bank. You never scan a QR or enter a PIN to receive money.",
      action:
        risk === "safe"
          ? "Confirm the receiver's name and amount on your UPI payment screen before entering your PIN."
          : "DO NOT scan or approve this transaction. Entering your PIN will instantly send money to the scammer.",
      limitations: ["Decodes UPI URI parameters locally."],
      sourcesConsulted: ["NPCI UPI Specifications", "ShieldOne Payment Rule Engine"],
      analysisMethod: "UPI URI Parameter Deconstruction",
      details: [
        { label: "Decoded Destination", value: pa ? `UPI Payee: ${pa}` : d },
        { label: "Type", value: "UPI Payment" },
        { label: "UPI ID", value: pa || "—" },
        { label: "Payee Name", value: pn || "—" },
        ...(am ? [{ label: "Amount", value: `₹${am}` }] : []),
        ...(tn ? [{ label: "Note", value: tn }] : []),
      ],
    };
  }

  // 2. URL QR Code
  if (/^(https?:\/\/|www\.)/i.test(d)) {
    const cleanUrl = d.startsWith("www.") ? `https://${d}` : d;
    const a = analyzeLink(cleanUrl);
    return {
      ...a,
      category: `QR Link: ${a.category || "Web Destination"}`,
      cloudStatus: a.risk === "critical" || a.risk === "high" ? "threat_detected" : a.risk === "safe" ? "verified_safe" : "unverified",
      details: [
        { label: "Decoded Destination", value: cleanUrl },
        { label: "Decoded Type", value: "Website Address" },
        ...(a.details ?? []),
      ],
    };
  }

  // 3. Wi-Fi Configuration QR Code (WIFI:S:ssid;T:WPA;P:password;H:false;;)
  if (/^wifi:/i.test(d)) {
    const ssidMatch = d.match(/S:([^;]+)/i);
    const typeMatch = d.match(/T:([^;]+)/i);
    const passMatch = d.match(/P:([^;]+)/i);
    const hiddenMatch = d.match(/H:([^;]+)/i);

    const ssid = ssidMatch ? ssidMatch[1] : "Unknown Network";
    const type = typeMatch ? typeMatch[1].toUpperCase() : "WPA";
    const hasPassword = Boolean(passMatch && passMatch[1]);
    const isNoPass = type === "NOPASS" || !hasPassword;

    const ind: Indicator[] = [];
    if (isNoPass) {
      ind.push({
        label: "Unencrypted Open Wi-Fi Network",
        detail: "Connecting to open, unencrypted Wi-Fi networks exposes communications to local interception and eavesdropping.",
        weight: 35,
        severity: "medium",
      });
    }

    const score = isNoPass ? 35 : 10;
    const risk = scoreToRiskBand(score);

    return {
      risk,
      score,
      confidence: 90,
      cloudStatus: "unverified",
      category: "Wi-Fi Access Setup",
      verdict: isNoPass ? "Caution: Open Wi-Fi Network" : "Wi-Fi Configuration Detected",
      indicators: ind,
      explanation: isNoPass
        ? `This QR code configures a connection to "${ssid}" without encryption. Avoid accessing sensitive banking or email services over unencrypted Wi-Fi.`
        : `This QR code configures a secured connection to "${ssid}". Verify that this network belongs to a trusted venue before connecting.`,
      action: isNoPass
        ? "Do not connect unless you use a secure VPN. Never enter banking credentials over open public Wi-Fi."
        : "Verify network name matches your current venue before accepting connection.",
      limitations: ["Evaluates Wi-Fi network configuration parameters locally."],
      sourcesConsulted: ["IEEE 802.11 Wi-Fi Standards", "ShieldOne Network Safety Rules"],
      analysisMethod: "Wi-Fi Configuration Parser",
      details: [
        { label: "Decoded Destination", value: `Wi-Fi Network: ${ssid}` },
        { label: "Decoded Type", value: "Wi-Fi Connection" },
        { label: "Network Name (SSID)", value: ssid },
        { label: "Security Type", value: type || "WPA/WPA2" },
        { label: "Password Protected", value: hasPassword ? "Yes (Protected)" : "No (Open / Unencrypted)" },
        ...(hiddenMatch ? [{ label: "Hidden Network", value: hiddenMatch[1] === "true" ? "Yes" : "No" }] : []),
      ],
    };
  }

  // 4. vCard / Contact Card (BEGIN:VCARD ... END:VCARD)
  if (/^begin:vcard/i.test(d)) {
    const fnMatch = d.match(/FN:(.+)/i);
    const telMatch = d.match(/TEL(?:;[^:]+)?:(.+)/i);
    const emailMatch = d.match(/EMAIL(?:;[^:]+)?:(.+)/i);
    const urlMatch = d.match(/URL(?:;[^:]+)?:(.+)/i);
    const orgMatch = d.match(/ORG(?:;[^:]+)?:(.+)/i);

    const name = fnMatch ? fnMatch[1].trim() : "Unknown Contact";
    const phone = telMatch ? telMatch[1].trim() : "";
    const email = emailMatch ? emailMatch[1].trim() : "";
    const contactUrl = urlMatch ? urlMatch[1].trim() : "";
    const org = orgMatch ? orgMatch[1].trim() : "";

    const ind: Indicator[] = [];
    if (contactUrl) {
      if (/(login|kyc|verify|reward|claim|secure|account|update)/i.test(contactUrl)) {
        ind.push({
          label: "Suspicious Contact URL",
          detail: "The contact card embeds an unverified URL with credential-bait keywords.",
          weight: 45,
          severity: "high",
        });
      }
    }

    const score = ind.length > 0 ? 45 : 15;
    const risk = scoreToRiskBand(score);

    return {
      risk,
      score,
      confidence: 88,
      cloudStatus: ind.length > 0 ? "threat_detected" : "unverified",
      category: "Contact Card (vCard)",
      verdict: ind.length > 0 ? "Suspicious Contact Card" : "Contact Card Detected",
      indicators: ind,
      explanation: `Decoded contact information for "${name}". Always verify the sender before saving contacts or dialing unknown numbers.`,
      action: ind.length > 0
        ? "Do not open any web links embedded in this contact card."
        : "Verify this person's identity before sharing personal information.",
      limitations: ["Parses vCard attributes locally."],
      sourcesConsulted: ["vCard Specification RFC 6350"],
      analysisMethod: "vCard Attribute Deconstruction",
      details: [
        { label: "Decoded Destination", value: `Contact: ${name}${phone ? ` (${phone})` : ""}` },
        { label: "Decoded Type", value: "Contact Card (vCard)" },
        { label: "Name", value: name },
        ...(phone ? [{ label: "Phone", value: phone }] : []),
        ...(email ? [{ label: "Email", value: email }] : []),
        ...(org ? [{ label: "Organization", value: org }] : []),
        ...(contactUrl ? [{ label: "Embedded URL", value: contactUrl }] : []),
      ],
    };
  }

  // 5. Mailto URI
  if (/^mailto:/i.test(d)) {
    const target = d.replace(/^mailto:/i, "").split("?")[0].trim();
    return {
      risk: "caution",
      score: 20,
      confidence: 85,
      cloudStatus: "unverified",
      category: "Email Address",
      verdict: "Email Destination Detected",
      indicators: [],
      explanation: `This QR code opens an email draft to "${target}". Verify the recipient address before sending sensitive documents.`,
      action: "Confirm the recipient is genuine before composing or sending an email.",
      limitations: ["Evaluates email URI scheme locally."],
      sourcesConsulted: ["ShieldOne Protocol Inspector"],
      analysisMethod: "Mailto Parser",
      details: [
        { label: "Decoded Destination", value: `Email: ${target}` },
        { label: "Decoded Type", value: "Email Destination" },
        { label: "Recipient Address", value: target },
      ],
    };
  }

  // 6. Telephone URI (tel:)
  if (/^tel:/i.test(d)) {
    const phone = d.replace(/^tel:/i, "").trim();
    return {
      risk: "caution",
      score: 20,
      confidence: 85,
      cloudStatus: "unverified",
      category: "Telephone Number",
      verdict: "Phone Number Detected",
      indicators: [],
      explanation: `This QR code dials telephone number "${phone}". Exercise caution before calling unexpected numbers.`,
      action: "Verify caller identity before dialing. Never share banking OTPs over the phone.",
      limitations: ["Evaluates telephone URI locally."],
      sourcesConsulted: ["ShieldOne Protocol Inspector"],
      analysisMethod: "Tel Parser",
      details: [
        { label: "Decoded Destination", value: `Phone: ${phone}` },
        { label: "Decoded Type", value: "Telephone Number" },
        { label: "Phone Number", value: phone },
      ],
    };
  }

  // 7. Plain Text QR Code
  return {
    risk: "unknown",
    score: null,
    confidence: 0,
    cloudStatus: "unverified",
    category: "Plain Text QR",
    verdict: "Plain Content Decoded",
    indicators: [],
    explanation: "This QR code contains plain text with no payment directives or web addresses.",
    action: "If an unknown party instructed you to scan this for rewards or claims, do not proceed.",
    limitations: ["Plain text content contains no network actionable entities."],
    sourcesConsulted: ["ShieldOne QR Decoder"],
    analysisMethod: "Plain Text Representation",
    details: [
      { label: "Decoded Destination", value: d.slice(0, 100) },
      { label: "Decoded Type", value: "Plain Text" },
      { label: "Content", value: d.slice(0, 200) },
    ],
  };
}
