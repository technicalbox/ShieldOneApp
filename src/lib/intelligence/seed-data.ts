import type { KeywordRecord, TldRecord, TrustedDomainRecord } from "../detector/types";

export const SEED_BUNDLE_METADATA = {
  manifest_version: 1 as const,
  bundle_version: "2026.11.14.01",
  sequence: 1,
  compiled_at: "2026-11-14T00:00:00Z",
  expires_at: "2027-11-14T00:00:00Z",
  counts: {
    keywords: 99,
    tlds: 16,
    trusted_domains: 14,
  },
};

export const SEED_KEYWORDS: KeywordRecord[] = [
  {
    "keyword": "this is your boss",
    "weight": 14,
    "category": "authority",
    "severity": "high",
    "language": "en",
    "source": "shieldone"
  },
  {
    "keyword": "from the bank",
    "weight": 14,
    "category": "authority",
    "severity": "high",
    "language": "en",
    "source": "shieldone"
  },
  {
    "keyword": "customs",
    "weight": 12,
    "category": "authority",
    "severity": "medium",
    "language": "en",
    "source": "shieldone"
  },
  {
    "keyword": "police",
    "weight": 14,
    "category": "authority",
    "severity": "high",
    "language": "en",
    "source": "shieldone"
  },
  {
    "keyword": "income tax",
    "weight": 14,
    "category": "authority",
    "severity": "high",
    "language": "en",
    "source": "shieldone"
  },
  {
    "keyword": "courier",
    "weight": 10,
    "category": "authority",
    "severity": "medium",
    "language": "en",
    "source": "shieldone"
  },
  {
    "keyword": "government",
    "weight": 12,
    "category": "authority",
    "severity": "medium",
    "language": "en",
    "source": "osint"
  },
  {
    "keyword": "rbi",
    "weight": 14,
    "category": "authority",
    "severity": "high",
    "language": "en",
    "source": "osint"
  },
  {
    "keyword": "central bureau",
    "weight": 16,
    "category": "authority",
    "severity": "high",
    "language": "en",
    "source": "osint"
  },
  {
    "keyword": "cyber cell",
    "weight": 14,
    "category": "authority",
    "severity": "high",
    "language": "en",
    "source": "osint"
  },
  {
    "keyword": "sarkar",
    "weight": 12,
    "category": "authority",
    "severity": "medium",
    "language": "hi",
    "source": "shieldone"
  },
  {
    "keyword": "bank se",
    "weight": 14,
    "category": "authority",
    "severity": "high",
    "language": "hi",
    "source": "shieldone"
  },
  {
    "keyword": "police se",
    "weight": 14,
    "category": "authority",
    "severity": "high",
    "language": "hi",
    "source": "shieldone"
  },
  {
    "keyword": "upi",
    "weight": 10,
    "category": "payment_channel",
    "severity": "medium",
    "language": "en",
    "source": "shieldone"
  },
  {
    "keyword": "google play card",
    "weight": 16,
    "category": "payment_channel",
    "severity": "high",
    "language": "en",
    "source": "shieldone"
  },
  {
    "keyword": "itunes",
    "weight": 16,
    "category": "payment_channel",
    "severity": "high",
    "language": "en",
    "source": "shieldone"
  },
  {
    "keyword": "btc",
    "weight": 12,
    "category": "payment_channel",
    "severity": "medium",
    "language": "en",
    "source": "shieldone"
  },
  {
    "keyword": "usdt",
    "weight": 12,
    "category": "payment_channel",
    "severity": "medium",
    "language": "en",
    "source": "shieldone"
  },
  {
    "keyword": "western union",
    "weight": 16,
    "category": "payment_channel",
    "severity": "high",
    "language": "en",
    "source": "shieldone"
  },
  {
    "keyword": "paytm",
    "weight": 8,
    "category": "payment_channel",
    "severity": "low",
    "language": "en",
    "source": "shieldone"
  },
  {
    "keyword": "phonepe",
    "weight": 8,
    "category": "payment_channel",
    "severity": "low",
    "language": "en",
    "source": "shieldone"
  },
  {
    "keyword": "gpay",
    "weight": 8,
    "category": "payment_channel",
    "severity": "low",
    "language": "en",
    "source": "shieldone"
  },
  {
    "keyword": "hawala",
    "weight": 18,
    "category": "payment_channel",
    "severity": "high",
    "language": "en",
    "source": "osint"
  },
  {
    "keyword": "moneygram",
    "weight": 16,
    "category": "payment_channel",
    "severity": "high",
    "language": "en",
    "source": "osint"
  },
  {
    "keyword": "account blocked",
    "weight": 16,
    "category": "fear",
    "severity": "high",
    "language": "en",
    "source": "shieldone"
  },
  {
    "keyword": "account suspended",
    "weight": 16,
    "category": "fear",
    "severity": "high",
    "language": "en",
    "source": "shieldone"
  },
  {
    "keyword": "account frozen",
    "weight": 16,
    "category": "fear",
    "severity": "high",
    "language": "en",
    "source": "shieldone"
  },
  {
    "keyword": "legal action",
    "weight": 18,
    "category": "fear",
    "severity": "high",
    "language": "en",
    "source": "shieldone"
  },
  {
    "keyword": "arrest",
    "weight": 20,
    "category": "fear",
    "severity": "critical",
    "language": "en",
    "source": "shieldone"
  },
  {
    "keyword": "fine of",
    "weight": 14,
    "category": "fear",
    "severity": "high",
    "language": "en",
    "source": "shieldone"
  },
  {
    "keyword": "blacklist",
    "weight": 14,
    "category": "fear",
    "severity": "high",
    "language": "en",
    "source": "shieldone"
  },
  {
    "keyword": "kyc pending",
    "weight": 14,
    "category": "fear",
    "severity": "medium",
    "language": "en",
    "source": "shieldone"
  },
  {
    "keyword": "kyc expired",
    "weight": 14,
    "category": "fear",
    "severity": "medium",
    "language": "en",
    "source": "shieldone"
  },
  {
    "keyword": "warrant",
    "weight": 20,
    "category": "fear",
    "severity": "critical",
    "language": "en",
    "source": "osint"
  },
  {
    "keyword": "police case",
    "weight": 18,
    "category": "fear",
    "severity": "high",
    "language": "en",
    "source": "osint"
  },
  {
    "keyword": "tax notice",
    "weight": 14,
    "category": "fear",
    "severity": "high",
    "language": "en",
    "source": "osint"
  },
  {
    "keyword": "giraftar",
    "weight": 20,
    "category": "fear",
    "severity": "critical",
    "language": "hi",
    "source": "shieldone"
  },
  {
    "keyword": "kanuni karwahi",
    "weight": 18,
    "category": "fear",
    "severity": "high",
    "language": "hi",
    "source": "shieldone"
  },
  {
    "keyword": "khata band",
    "weight": 16,
    "category": "fear",
    "severity": "high",
    "language": "hi",
    "source": "shieldone"
  },
  {
    "keyword": "jurmana",
    "weight": 14,
    "category": "fear",
    "severity": "high",
    "language": "hi",
    "source": "shieldone"
  },
  {
    "keyword": "lottery",
    "weight": 20,
    "category": "greed",
    "severity": "high",
    "language": "en",
    "source": "guardian_ai"
  },
  {
    "keyword": "winner",
    "weight": 18,
    "category": "greed",
    "severity": "high",
    "language": "en",
    "source": "guardian_ai"
  },
  {
    "keyword": "you have won",
    "weight": 20,
    "category": "greed",
    "severity": "high",
    "language": "en",
    "source": "shieldone"
  },
  {
    "keyword": "congratulations",
    "weight": 14,
    "category": "greed",
    "severity": "medium",
    "language": "en",
    "source": "shieldone"
  },
  {
    "keyword": "lucky winner",
    "weight": 20,
    "category": "greed",
    "severity": "high",
    "language": "en",
    "source": "shieldone"
  },
  {
    "keyword": "cash back",
    "weight": 12,
    "category": "greed",
    "severity": "medium",
    "language": "en",
    "source": "shieldone"
  },
  {
    "keyword": "refund approved",
    "weight": 14,
    "category": "greed",
    "severity": "medium",
    "language": "en",
    "source": "shieldone"
  },
  {
    "keyword": "claim your",
    "weight": 14,
    "category": "greed",
    "severity": "medium",
    "language": "en",
    "source": "shieldone"
  },
  {
    "keyword": "free gift",
    "weight": 12,
    "category": "greed",
    "severity": "medium",
    "language": "en",
    "source": "shieldone"
  },
  {
    "keyword": "investment",
    "weight": 10,
    "category": "greed",
    "severity": "medium",
    "language": "en",
    "source": "guardian_ai"
  },
  {
    "keyword": "guaranteed returns",
    "weight": 18,
    "category": "greed",
    "severity": "high",
    "language": "en",
    "source": "osint"
  },
  {
    "keyword": "double your money",
    "weight": 20,
    "category": "greed",
    "severity": "high",
    "language": "en",
    "source": "osint"
  },
  {
    "keyword": "risk free",
    "weight": 14,
    "category": "greed",
    "severity": "medium",
    "language": "en",
    "source": "osint"
  },
  {
    "keyword": "wire transfer",
    "weight": 14,
    "category": "greed",
    "severity": "high",
    "language": "en",
    "source": "guardian_ai"
  },
  {
    "keyword": "gift card",
    "weight": 16,
    "category": "greed",
    "severity": "high",
    "language": "en",
    "source": "guardian_ai"
  },
  {
    "keyword": "crypto",
    "weight": 10,
    "category": "greed",
    "severity": "medium",
    "language": "en",
    "source": "guardian_ai"
  },
  {
    "keyword": "bitcoin",
    "weight": 10,
    "category": "greed",
    "severity": "medium",
    "language": "en",
    "source": "guardian_ai"
  },
  {
    "keyword": "inam",
    "weight": 16,
    "category": "greed",
    "severity": "high",
    "language": "hi",
    "source": "shieldone"
  },
  {
    "keyword": "jeet gaye",
    "weight": 18,
    "category": "greed",
    "severity": "high",
    "language": "hi",
    "source": "shieldone"
  },
  {
    "keyword": "muft",
    "weight": 12,
    "category": "greed",
    "severity": "medium",
    "language": "hi",
    "source": "shieldone"
  },
  {
    "keyword": "paisa double",
    "weight": 20,
    "category": "greed",
    "severity": "high",
    "language": "hi",
    "source": "shieldone"
  },
  {
    "keyword": "otp",
    "weight": 18,
    "category": "credential_harvesting",
    "severity": "critical",
    "language": "en",
    "source": "shieldone"
  },
  {
    "keyword": "one time password",
    "weight": 18,
    "category": "credential_harvesting",
    "severity": "critical",
    "language": "en",
    "source": "shieldone"
  },
  {
    "keyword": "cvv",
    "weight": 20,
    "category": "credential_harvesting",
    "severity": "critical",
    "language": "en",
    "source": "shieldone"
  },
  {
    "keyword": "pin",
    "weight": 16,
    "category": "credential_harvesting",
    "severity": "critical",
    "language": "en",
    "source": "shieldone"
  },
  {
    "keyword": "password",
    "weight": 14,
    "category": "credential_harvesting",
    "severity": "high",
    "language": "en",
    "source": "shieldone"
  },
  {
    "keyword": "net banking",
    "weight": 16,
    "category": "credential_harvesting",
    "severity": "critical",
    "language": "en",
    "source": "shieldone"
  },
  {
    "keyword": "aadhaar",
    "weight": 16,
    "category": "credential_harvesting",
    "severity": "critical",
    "language": "en",
    "source": "shieldone"
  },
  {
    "keyword": "social security",
    "weight": 16,
    "category": "credential_harvesting",
    "severity": "critical",
    "language": "en",
    "source": "shieldone"
  },
  {
    "keyword": "seed phrase",
    "weight": 20,
    "category": "credential_harvesting",
    "severity": "critical",
    "language": "en",
    "source": "shieldone"
  },
  {
    "keyword": "click here",
    "weight": 12,
    "category": "phishing",
    "severity": "medium",
    "language": "en",
    "source": "guardian_ai"
  },
  {
    "keyword": "login here",
    "weight": 12,
    "category": "phishing",
    "severity": "medium",
    "language": "en",
    "source": "guardian_ai"
  },
  {
    "keyword": "confirm your identity",
    "weight": 14,
    "category": "phishing",
    "severity": "high",
    "language": "en",
    "source": "osint"
  },
  {
    "keyword": "update your details",
    "weight": 12,
    "category": "phishing",
    "severity": "medium",
    "language": "en",
    "source": "osint"
  },
  {
    "keyword": "verify your identity",
    "weight": 14,
    "category": "phishing",
    "severity": "high",
    "language": "en",
    "source": "osint"
  },
  {
    "keyword": "don't tell",
    "weight": 12,
    "category": "secrecy",
    "severity": "medium",
    "language": "en",
    "source": "shieldone"
  },
  {
    "keyword": "keep this between us",
    "weight": 14,
    "category": "secrecy",
    "severity": "medium",
    "language": "en",
    "source": "shieldone"
  },
  {
    "keyword": "keep this secret",
    "weight": 14,
    "category": "secrecy",
    "severity": "medium",
    "language": "en",
    "source": "shieldone"
  },
  {
    "keyword": "kisi ko mat batana",
    "weight": 14,
    "category": "secrecy",
    "severity": "medium",
    "language": "hi",
    "source": "shieldone"
  },
  {
    "keyword": "urgent",
    "weight": 8,
    "category": "urgency",
    "severity": "medium",
    "language": "en",
    "source": "guardian_ai"
  },
  {
    "keyword": "urgently",
    "weight": 8,
    "category": "urgency",
    "severity": "medium",
    "language": "en",
    "source": "guardian_ai"
  },
  {
    "keyword": "immediately",
    "weight": 10,
    "category": "urgency",
    "severity": "medium",
    "language": "en",
    "source": "guardian_ai"
  },
  {
    "keyword": "act now",
    "weight": 12,
    "category": "urgency",
    "severity": "medium",
    "language": "en",
    "source": "guardian_ai"
  },
  {
    "keyword": "right now",
    "weight": 8,
    "category": "urgency",
    "severity": "medium",
    "language": "en",
    "source": "shieldone"
  },
  {
    "keyword": "asap",
    "weight": 8,
    "category": "urgency",
    "severity": "medium",
    "language": "en",
    "source": "shieldone"
  },
  {
    "keyword": "last warning",
    "weight": 14,
    "category": "urgency",
    "severity": "high",
    "language": "en",
    "source": "shieldone"
  },
  {
    "keyword": "final notice",
    "weight": 14,
    "category": "urgency",
    "severity": "high",
    "language": "en",
    "source": "shieldone"
  },
  {
    "keyword": "expires today",
    "weight": 12,
    "category": "urgency",
    "severity": "medium",
    "language": "en",
    "source": "shieldone"
  },
  {
    "keyword": "expires soon",
    "weight": 10,
    "category": "urgency",
    "severity": "medium",
    "language": "en",
    "source": "shieldone"
  },
  {
    "keyword": "suspended",
    "weight": 14,
    "category": "urgency",
    "severity": "high",
    "language": "en",
    "source": "guardian_ai"
  },
  {
    "keyword": "action required",
    "weight": 12,
    "category": "urgency",
    "severity": "medium",
    "language": "en",
    "source": "guardian_ai"
  },
  {
    "keyword": "verify your account",
    "weight": 18,
    "category": "urgency",
    "severity": "high",
    "language": "en",
    "source": "guardian_ai"
  },
  {
    "keyword": "limited time",
    "weight": 10,
    "category": "urgency",
    "severity": "medium",
    "language": "en",
    "source": "osint"
  },
  {
    "keyword": "respond within",
    "weight": 10,
    "category": "urgency",
    "severity": "medium",
    "language": "en",
    "source": "osint"
  },
  {
    "keyword": "jaldi karo",
    "weight": 10,
    "category": "urgency",
    "severity": "medium",
    "language": "hi",
    "source": "shieldone"
  },
  {
    "keyword": "turant",
    "weight": 10,
    "category": "urgency",
    "severity": "medium",
    "language": "hi",
    "source": "shieldone"
  },
  {
    "keyword": "abhi karo",
    "weight": 10,
    "category": "urgency",
    "severity": "medium",
    "language": "hi",
    "source": "shieldone"
  },
  {
    "keyword": "aakhri mauka",
    "weight": 14,
    "category": "urgency",
    "severity": "high",
    "language": "hi",
    "source": "shieldone"
  },
  {
    "keyword": "fauran",
    "weight": 10,
    "category": "urgency",
    "severity": "medium",
    "language": "hi",
    "source": "shieldone"
  }
];

export const SEED_TLDS: TldRecord[] = [
  {
    "tld": ".xyz",
    "severity": "medium",
    "source": "guardian_ai",
    "notes": "Highly abused for cheap disposable domains"
  },
  {
    "tld": ".top",
    "severity": "medium",
    "source": "guardian_ai",
    "notes": "Highly abused"
  },
  {
    "tld": ".loan",
    "severity": "high",
    "source": "guardian_ai",
    "notes": "Associated with financial scams"
  },
  {
    "tld": ".win",
    "severity": "medium",
    "source": "guardian_ai",
    "notes": "Associated with lottery scams"
  },
  {
    "tld": ".click",
    "severity": "medium",
    "source": "guardian_ai",
    "notes": "Highly abused"
  },
  {
    "tld": ".zip",
    "severity": "high",
    "source": "shieldone",
    "notes": "Used for malware distribution"
  },
  {
    "tld": ".mov",
    "severity": "high",
    "source": "shieldone",
    "notes": "Used for malware distribution"
  },
  {
    "tld": ".country",
    "severity": "low",
    "source": "shieldone",
    "notes": "Suspicious TLD"
  },
  {
    "tld": ".gq",
    "severity": "high",
    "source": "shieldone",
    "notes": "Free TLD, highly abused"
  },
  {
    "tld": ".cf",
    "severity": "high",
    "source": "shieldone",
    "notes": "Free TLD, highly abused"
  },
  {
    "tld": ".tk",
    "severity": "high",
    "source": "shieldone",
    "notes": "Free TLD, highly abused"
  },
  {
    "tld": ".ml",
    "severity": "high",
    "source": "shieldone",
    "notes": "Free TLD, highly abused"
  },
  {
    "tld": ".rest",
    "severity": "low",
    "source": "shieldone",
    "notes": "Suspicious TLD"
  },
  {
    "tld": ".quest",
    "severity": "low",
    "source": "shieldone",
    "notes": "Suspicious TLD"
  },
  {
    "tld": ".cam",
    "severity": "low",
    "source": "shieldone",
    "notes": "Suspicious TLD"
  },
  {
    "tld": ".lol",
    "severity": "low",
    "source": "shieldone",
    "notes": "Suspicious TLD"
  }
];

export const SEED_TRUSTED_DOMAINS: TrustedDomainRecord[] = [
  {
    "domain": "wikipedia.org",
    "category": "reference",
    "confidence": 98
  },
  {
    "domain": "en.wikipedia.org",
    "category": "reference",
    "confidence": 98
  },
  {
    "domain": "google.com",
    "category": "search_engine",
    "confidence": 99
  },
  {
    "domain": "github.com",
    "category": "developer_platform",
    "confidence": 99
  },
  {
    "domain": "microsoft.com",
    "category": "technology",
    "confidence": 99
  },
  {
    "domain": "apple.com",
    "category": "technology",
    "confidence": 99
  },
  {
    "domain": "amazon.com",
    "category": "ecommerce",
    "confidence": 95
  },
  {
    "domain": "cloudflare.com",
    "category": "infrastructure",
    "confidence": 99
  },
  {
    "domain": "mozilla.org",
    "category": "software",
    "confidence": 99
  },
  {
    "domain": "nih.gov",
    "category": "government",
    "confidence": 99
  },
  {
    "domain": "gov.in",
    "category": "government",
    "confidence": 99
  },
  {
    "domain": "who.int",
    "category": "international_org",
    "confidence": 99
  },
  {
    "domain": "stackexchange.com",
    "category": "developer_platform",
    "confidence": 98
  },
  {
    "domain": "stackoverflow.com",
    "category": "developer_platform",
    "confidence": 98
  }
];
