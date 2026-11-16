package com.shieldone.app;

import java.util.ArrayList;
import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

public class NotificationThreatDetector {

    public static class DetectionResult {
        public final boolean isThreat;
        public final int riskScore;
        public final String riskLevel; // "safe", "caution", "suspicious", "high", "critical"
        public final String primaryThreat;
        public final String explanation;
        public final List<String> matchedRules;

        public DetectionResult(boolean isThreat, int riskScore, String riskLevel, String primaryThreat, String explanation, List<String> matchedRules) {
            this.isThreat = isThreat;
            this.riskScore = riskScore;
            this.riskLevel = riskLevel;
            this.primaryThreat = primaryThreat;
            this.explanation = explanation;
            this.matchedRules = matchedRules;
        }
    }

    private static class Rule {
        final String id;
        final String label;
        final int weight;
        final String severity; // "low", "medium", "high", "critical"
        final String explanation;
        final Pattern pattern;

        Rule(String id, String label, int weight, String severity, String explanation, String regex) {
            this.id = id;
            this.label = label;
            this.weight = weight;
            this.severity = severity;
            this.explanation = explanation;
            this.pattern = Pattern.compile(regex, Pattern.CASE_INSENSITIVE | Pattern.UNICODE_CASE | Pattern.DOTALL);
        }
    }

    private static final List<Rule> RULES = new ArrayList<>();

    static {
        RULES.add(new Rule(
            "credential-harvesting",
            "Credential Harvesting Attempt",
            30,
            "critical",
            "Requests for OTP, passwords, PINs, or recovery phrases that legitimate services never ask for.",
            "\\b(share (?:your )?(?:otp|one[- ]time password|pin|password|seed phrase|secret recovery phrase|cvv)|enter (?:your )?(?:otp|pin|password)|sh@re 0tp|ఓటీపీ|పాస్‌వర్డ్|పిన్)\\b"
        ));

        RULES.add(new Rule(
            "upi-pin-fraud",
            "UPI PIN Receive Money Trap",
            30,
            "critical",
            "Claims UPI PIN is required to receive money. UPI PIN is only ever used to send money, never to receive.",
            "\\b((?:upi|atm|mpin) pin (?:is )?(?:required|needed|enter) to receive|(?:enter|put|type|share) (?:your )?(?:upi |atm |mpin )?pin to (?:get|receive|accept|claim) (?:the )?(?:money|cash|cashback|refund|funds|amount)|approve (?:the )?collect request to receive|డబ్బులు స్వీకరించడానికి పిన్)\\b"
        ));

        RULES.add(new Rule(
            "kyc-threat",
            "Fake KYC & Account Block Threat",
            30,
            "critical",
            "Threatens immediate account suspension if KYC, PAN, or Aadhaar is not updated immediately.",
            "\\b(kyc (?:expired|update|verification|mandatory|pending|suspended)|update (?:your )?(?:pan|aadhaar|kyc)|link (?:your )?(?:aadhaar|pan)|complete kyc|complete kyc immediately|కేవైసీ|పాన్ కార్డ్|ఆధార్)\\b"
        ));

        RULES.add(new Rule(
            "remote-access-app",
            "Remote Device Access App",
            30,
            "critical",
            "Instructs victim to install remote control or screen-sharing apps like AnyDesk, TeamViewer, or RustDesk.",
            "\\b(anydesk|teamviewer|quicksupport|rustdesk|screen share|screen sharing app|apk download)\\b"
        ));

        RULES.add(new Rule(
            "digital-arrest-authority",
            "Digital Arrest / Authority Intimidation",
            30,
            "critical",
            "Impersonates police, customs, CBI, or courts threatening digital arrest or asset seizure.",
            "\\b(digital arrest|customs officer|narcotics bureau|cbi officer|mumbai police|delhi police|fedex parcel containing drugs|passport seized|supreme court warrant|పోలీస్|కస్టమ్స్|వారెంట్)\\b"
        ));

        RULES.add(new Rule(
            "utility-threat",
            "Utility Disconnection Threat",
            22,
            "high",
            "False electricity or power disconnection threats pressuring victims into calling fake helpline numbers.",
            "\\b((?:electricity|power|bijli|current bill|vidyut|discom|bescom).{0,45}(?:disconnect(?:ed|ion)?|cutoff|cut off|terminated|suspended)|power cutoff chestaru|bill was not updated|call (?:electricity |our )?officer|call this number|విద్యుత్ కనెక్షన్|కరెంట్ బిల్లు)\\b"
        ));

        RULES.add(new Rule(
            "parcel-delivery",
            "Parcel On Hold Delivery Scam",
            22,
            "high",
            "Fake postal or courier fee requests used to harvest credit card or banking credentials.",
            "\\b((?:india post|postal|speed post|parcel|package|shipment|courier|delivery).{0,55}(?:on hold|failed|held|could not be delivered|cannot be delivered|undelivered|address incomplete|update address|wrong address|reschedule|redelivery)|pay (?:₹|rs\\.?|inr)?\\s?\\d+.{0,35}(?:reschedule|redelivery|parcel|customs duty|courier fee)|పార్శిల్|డెలివరీ)\\b"
        ));

        RULES.add(new Rule(
            "lottery-prize",
            "Lottery & Advance Fee Scam",
            22,
            "high",
            "Fake lottery, reward points, or prize claims requiring processing charges or fees.",
            "\\b((?:won|winner|lottery|lucky draw|kbc|cash prize|gift voucher|reward points).{0,45}(?:pay|fee|processing|registration|claim|cheque)|pay (?:a )?(?:processing|claim|registration) fee|లాటరీ|బహుమతి)\\b"
        ));

        RULES.add(new Rule(
            "job-task-scam",
            "Part-Time Job / Task Scam",
            22,
            "high",
            "Pretends to offer high daily earnings for liking videos, writing reviews, or doing Telegram tasks.",
            "\\b((?:work from home|part[- ]time job|daily income|telegram task|youtube like|review job|hotel rating).{0,35}(?:earn|₹|rs\\.?|\\d{3,5})|daily earning guaranteed|పార్ట్ టైమ్ జాబ్|ఇంటి నుండే పని)\\b"
        ));

        RULES.add(new Rule(
            "payment-rails",
            "Untraceable Payment Request",
            22,
            "high",
            "Requests untraceable payment channels such as gift cards, crypto, or wire transfers.",
            "\\b(gift card|amazon pay voucher|google play card|steam card|crypto|bitcoin|usdt|eth|wire transfer|western union|moneygram)\\b"
        ));

        RULES.add(new Rule(
            "threat",
            "Threat or Coercion",
            22,
            "high",
            "Threatens legal action, arrest, court summons, or account freezing to induce panic.",
            "\\b(warrant|arrest|legal action|court summons|service (?:will be )?suspended|account (?:will be )?(?:blocked|frozen|terminated)|sim (?:will be )?deactivated)\\b"
        ));

        RULES.add(new Rule(
            "urgency",
            "Urgency Pressure",
            14,
            "medium",
            "Pressure tactics demanding immediate action without giving you time to think or verify.",
            "\\b(urgent(?:ly)?|immediately|right now|asap|within \\d+ (?:minutes|hours)|last warning|final notice|expires? (?:today|soon))\\b"
        ));

        RULES.add(new Rule(
            "raw-ip",
            "Raw IP Address Link",
            14,
            "medium",
            "Links with bare IP addresses instead of trusted domain names.",
            "https?://\\d{1,3}(?:\\.\\d{1,3}){3}\\S*"
        ));

        RULES.add(new Rule(
            "secrecy",
            "Secrecy Demand",
            14,
            "medium",
            "Requests to keep the interaction secret or hidden from family, bank, or advisors.",
            "\\b(don't tell|do not (?:tell|discuss|mention)|keep this (?:between us|quiet|secret)|strictly confidential|before you talk to anyone)\\b"
        ));
    }

    public static DetectionResult analyze(String title, String text) {
        String combined = ((title != null ? title : "") + " " + (text != null ? text : "")).trim();
        if (combined.isEmpty()) {
            return new DetectionResult(false, 0, "safe", null, "No content to analyze.", new ArrayList<>());
        }

        int score = 0;
        List<String> matched = new ArrayList<>();
        String primaryThreat = null;
        String primaryExplanation = null;
        int maxWeight = 0;

        for (Rule rule : RULES) {
            Matcher m = rule.pattern.matcher(combined);
            if (m.find()) {
                score += rule.weight;
                matched.add(rule.id);
                if (rule.weight > maxWeight) {
                    maxWeight = rule.weight;
                    primaryThreat = rule.label;
                    primaryExplanation = rule.explanation;
                }
            }
        }

        int normalizedScore = Math.min(100, score);
        String riskLevel;
        if (normalizedScore >= 80) {
            riskLevel = "critical";
        } else if (normalizedScore >= 60) {
            riskLevel = "high";
        } else if (normalizedScore >= 35) {
            riskLevel = "suspicious";
        } else if (normalizedScore >= 15) {
            riskLevel = "caution";
        } else {
            riskLevel = "safe";
        }

        boolean isThreat = normalizedScore >= 60 || "critical".equals(riskLevel) || "high".equals(riskLevel);

        if (primaryExplanation == null) {
            primaryExplanation = isThreat
                ? "This notification contains patterns frequently associated with online scams."
                : "No high-risk scam patterns detected.";
        }

        return new DetectionResult(
            isThreat,
            normalizedScore,
            riskLevel,
            primaryThreat,
            primaryExplanation,
            matched
        );
    }
}
