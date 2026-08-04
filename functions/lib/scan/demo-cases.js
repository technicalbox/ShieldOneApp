"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DEMO_CASES = void 0;
/**
 * Curated, pre-computed scan reports for the public demo.
 *
 * These are real outputs captured from the pipeline, frozen into data so the
 * demo can render the exact scanner UI with no AI call, no session, and no
 * writes. Nothing here is generated at runtime.
 */
function stages(overrides) {
    const base = [
        { id: "input", label: "Input" },
        { id: "ocr", label: "OCR" },
        { id: "language", label: "Language" },
        { id: "indicators", label: "Threat indicators" },
        { id: "community", label: "Community match" },
        { id: "reasoning", label: "AI reasoning" },
        { id: "recommendation", label: "Recommendation" },
    ];
    return base.map((s) => ({
        id: s.id,
        label: s.label,
        status: "done",
        headline: "",
        durationMs: 0,
        facts: [],
        ...overrides[s.id],
    }));
}
exports.DEMO_CASES = [
    {
        slug: "whatsapp-impersonation",
        label: "WhatsApp impersonation",
        blurb: "A stranger claiming to be family, from a new number",
        report: {
            id: null,
            inputType: "text",
            inputText: "Hi Dad, I lost my phone so this is my new number. I'm in trouble and need ₹20,000 urgently — please send it by UPI now and don't tell mum.",
            url: null,
            verdict: "fraud",
            verdictLabel: "Likely scam",
            confidence: 91,
            summary: "This is the classic family-impersonation script: a new number, an emotional emergency, an immediate payment request, and a demand for secrecy. Every element exists to stop you verifying with the real person.",
            evidence: [
                {
                    quote: "this is my new number",
                    tactic: "Identity reset",
                    explanation: "Explains away the unfamiliar number before you question it, so the whole conversation rests on a claim you cannot check.",
                    severity: "high",
                    kind: "confirmed",
                },
                {
                    quote: "need ₹20,000 urgently",
                    tactic: "Urgency plus payment",
                    explanation: "A specific amount combined with time pressure. Urgency exists to remove the pause in which you would call the real person.",
                    severity: "critical",
                    kind: "confirmed",
                },
                {
                    quote: "don't tell mum",
                    tactic: "Isolation",
                    explanation: "Secrecy requests are a reliable fraud signal. Genuine family emergencies do not require you to avoid other family.",
                    severity: "high",
                    kind: "confirmed",
                },
                {
                    quote: "",
                    tactic: "Sender identity unverified",
                    explanation: "We cannot confirm who owns this number. That is a gap in the evidence, not proof either way.",
                    severity: "info",
                    kind: "missing",
                },
            ],
            reasoning: [
                {
                    step: "Read the request",
                    detail: "The message asks for money, not information, and it asks for it immediately.",
                },
                {
                    step: "Test the identity claim",
                    detail: "The sender's identity depends entirely on their own assertion, from a number with no history.",
                },
                {
                    step: "Weigh the pressure signals",
                    detail: "Urgency, secrecy, and an exact amount appear together. That combination is characteristic of impersonation fraud rather than genuine distress.",
                },
            ],
            recommendation: [
                "Do not send money.",
                "Call the person on their known, existing number — not this one.",
                "Ask something only the real person could answer if you do reply.",
                "Report and block the number in WhatsApp.",
            ],
            limitations: [
                "We cannot verify who actually owns this phone number.",
                "If your family member truly did lose their phone, a direct call to a known contact is the only safe way to confirm.",
            ],
            stages: stages({
                input: { headline: "138 characters of text", facts: ["Type: text", "No image"] },
                ocr: { status: "skipped", headline: "No image to read" },
                language: { headline: "English (Latin)", facts: ["Confidence 98%"] },
                indicators: {
                    headline: "3 high-pressure patterns matched",
                    facts: ["Identity reset", "Urgency + payment", "Secrecy request"],
                },
                community: {
                    headline: "Pattern widely reported",
                    facts: ["Family impersonation is among the most reported UPI scams"],
                },
                reasoning: { headline: "Likely scam · 91% confidence" },
                recommendation: { headline: "Do not send money — verify by calling" },
            }),
            model: "demo",
            createdAt: new Date("2026-01-14T09:20:00Z").toISOString(),
        },
    },
    {
        slug: "bank-kyc-sms",
        label: "Fake bank KYC SMS",
        blurb: "An account suspension threat with a lookalike link",
        report: {
            id: null,
            inputType: "text",
            inputText: "Dear customer, your account will be suspended within 30 minutes due to incomplete KYC. Verify now at hdfc-verify.link/x8s and approve the ₹1 collect request to restore access.",
            url: "http://hdfc-verify.link/x8s",
            verdict: "fraud",
            verdictLabel: "Likely scam",
            confidence: 94,
            summary: "A bank name is being borrowed by a domain the bank does not own, wrapped in a 30-minute deadline, and the 'verification' step is actually a payment authorisation. Banks never restore access through a collect request.",
            evidence: [
                {
                    quote: "suspended within 30 minutes",
                    tactic: "Manufactured deadline",
                    explanation: "Real KYC processes give you weeks and arrive through your bank's app, never a 30-minute SMS countdown.",
                    severity: "high",
                    kind: "confirmed",
                },
                {
                    quote: "hdfc-verify.link/x8s",
                    tactic: "Lookalike domain",
                    explanation: "The bank's name appears in the label, but the registered domain is 'verify.link' — controlled by whoever bought it, not the bank.",
                    severity: "critical",
                    kind: "confirmed",
                },
                {
                    quote: "approve the ₹1 collect request",
                    tactic: "Payment pull disguised as verification",
                    explanation: "A collect request takes money from you. Approving one authorises a debit; it never proves your identity.",
                    severity: "critical",
                    kind: "confirmed",
                },
            ],
            reasoning: [
                {
                    step: "Separate the brand from the domain",
                    detail: "The message claims a bank; the link resolves somewhere the bank has no control over.",
                },
                {
                    step: "Read what the action actually does",
                    detail: "The requested action is authorising a UPI collect — an outgoing payment, described as verification.",
                },
                {
                    step: "Check the process against reality",
                    detail: "No Indian bank completes KYC through a third-party link and a ₹1 debit approval.",
                },
            ],
            recommendation: [
                "Do not open the link and do not approve any collect request.",
                "Check your KYC status inside your bank's official app.",
                "Call the number printed on the back of your card if you are unsure.",
                "Forward the SMS to your bank's reporting channel, then delete it.",
            ],
            limitations: [
                "We inspected the link's structure, not its live content — the page may change or be taken down.",
                "We cannot see your actual KYC status; only your bank can confirm that.",
            ],
            stages: stages({
                input: { headline: "175 characters, 1 link", facts: ["Type: text", "1 URL found"] },
                ocr: { status: "skipped", headline: "No image to read" },
                language: { headline: "English (Latin)", facts: ["Confidence 99%"] },
                indicators: {
                    headline: "4 patterns matched, 2 critical",
                    facts: ["Deadline pressure", "Brand-in-subdomain", "Collect request", "Shortened path"],
                },
                community: {
                    headline: "Domain family previously reported",
                    facts: ["'*-verify.link' hosts recurring bank phishing pages"],
                },
                reasoning: { headline: "Likely scam · 94% confidence" },
                recommendation: { headline: "Verify only inside your bank's app" },
            }),
            model: "demo",
            createdAt: new Date("2026-01-21T14:05:00Z").toISOString(),
        },
    },
    {
        slug: "courier-delivery-link",
        label: "Courier delivery phishing",
        blurb: "A small redelivery fee behind a redirect chain",
        report: {
            id: null,
            inputType: "url",
            inputText: "https://india-post-redeliver.co/track?id=IN8842190",
            url: "https://india-post-redeliver.co/track?id=IN8842190",
            verdict: "suspicious",
            verdictLabel: "Suspicious",
            confidence: 72,
            summary: "The domain imitates a national postal service without belonging to it, and the page pattern behind these links collects card details for a small 'redelivery fee'. We could not load the live page, so this is a strong warning rather than a confirmed scam.",
            evidence: [
                {
                    quote: "india-post-redeliver.co",
                    tactic: "Imitated institution",
                    explanation: "India Post uses indiapost.gov.in. A '.co' domain with hyphenated keywords is not an official channel.",
                    severity: "high",
                    kind: "confirmed",
                },
                {
                    quote: "track?id=IN8842190",
                    tactic: "Plausible tracking format",
                    explanation: "A realistic-looking tracking ID makes the link feel legitimate, but the format is trivial to fabricate.",
                    severity: "medium",
                    kind: "suspicious",
                },
                {
                    quote: "",
                    tactic: "Live page content unverified",
                    explanation: "We did not fetch the destination page, so we cannot confirm what it asks for. Treat the risk as unresolved.",
                    severity: "info",
                    kind: "missing",
                },
            ],
            reasoning: [
                {
                    step: "Resolve the claimed sender",
                    detail: "The brand referenced does not own or operate this domain.",
                },
                {
                    step: "Consider whether a delivery is expected",
                    detail: "These campaigns are sent in bulk and rely on the chance that you are waiting for a parcel.",
                },
                {
                    step: "State the uncertainty",
                    detail: "Without the page contents, the honest verdict is suspicious rather than confirmed fraud.",
                },
            ],
            recommendation: [
                "Do not enter card details on this page.",
                "Track the parcel from the courier's own app or website instead.",
                "Genuine couriers do not collect redelivery fees by card through an SMS link.",
            ],
            limitations: [
                "The destination page was not fetched, so its contents are unknown.",
                "A legitimate reseller could in principle use an unofficial-looking domain; verify through the courier directly.",
            ],
            stages: stages({
                input: { headline: "Link submitted", facts: ["Type: url", "HTTPS"] },
                ocr: { status: "skipped", headline: "No image to read" },
                language: { status: "skipped", headline: "No message text supplied" },
                indicators: {
                    headline: "2 patterns matched",
                    facts: ["Institution imitation", "Bulk-campaign domain shape"],
                },
                community: {
                    headline: "Could not check",
                    facts: ["No community report exists for this exact host yet"],
                },
                reasoning: { headline: "Suspicious · 72% confidence" },
                recommendation: { headline: "Track from the courier's own app" },
            }),
            model: "demo",
            createdAt: new Date("2026-02-02T11:40:00Z").toISOString(),
        },
    },
    {
        slug: "fake-job-offer",
        label: "Fake job offer",
        blurb: "Guaranteed income, upfront registration fee",
        report: {
            id: null,
            inputType: "text",
            inputText: "Congratulations! You are selected for a work-from-home data entry role at ₹35,000/month. No interview needed. Pay a refundable ₹1,499 registration fee to activate your ID and start today.",
            url: null,
            verdict: "fraud",
            verdictLabel: "Likely scam",
            confidence: 88,
            summary: "A job you never applied for, with no interview and an upfront fee, is an advance-fee scam. Legitimate employers do not charge you to be hired, and 'refundable' is the hook that makes the payment feel safe.",
            evidence: [
                {
                    quote: "No interview needed",
                    tactic: "Removed scrutiny",
                    explanation: "Skipping assessment removes the step where you would learn who the employer actually is.",
                    severity: "medium",
                    kind: "confirmed",
                },
                {
                    quote: "refundable ₹1,499 registration fee",
                    tactic: "Advance fee",
                    explanation: "Paying to be employed is the defining feature of this fraud. 'Refundable' lowers your resistance and is never honoured.",
                    severity: "critical",
                    kind: "confirmed",
                },
                {
                    quote: "₹35,000/month",
                    tactic: "Disproportionate reward",
                    explanation: "The pay is set far above the market rate for the described work to make the fee feel like a bargain.",
                    severity: "high",
                    kind: "confirmed",
                },
                {
                    quote: "",
                    tactic: "Employer identity absent",
                    explanation: "No company name, no registered address, no named recruiter — there is nothing to verify.",
                    severity: "medium",
                    kind: "missing",
                },
            ],
            reasoning: [
                {
                    step: "Check the direction of money",
                    detail: "You are asked to pay the employer. That inverts a real hiring process.",
                },
                {
                    step: "Look for a verifiable entity",
                    detail: "The message names no company, so no independent check is possible.",
                },
                {
                    step: "Weigh reward against effort",
                    detail: "Unusually high pay for unskilled remote work with no interview is a consistent marker of this scam family.",
                },
            ],
            recommendation: [
                "Do not pay any fee.",
                "Search the company name on the official corporate registry before engaging.",
                "Treat any job requiring payment to start as fraudulent.",
            ],
            limitations: [
                "We cannot confirm whether a real company's name is being misused here, since none was given.",
            ],
            stages: stages({
                input: { headline: "186 characters of text", facts: ["Type: text", "No image"] },
                ocr: { status: "skipped", headline: "No image to read" },
                language: { headline: "English (Latin)", facts: ["Confidence 97%"] },
                indicators: {
                    headline: "3 patterns matched, 1 critical",
                    facts: ["Advance fee", "Disproportionate reward", "No verifiable entity"],
                },
                community: {
                    headline: "Pattern widely reported",
                    facts: ["Registration-fee job scams are a high-volume category"],
                },
                reasoning: { headline: "Likely scam · 88% confidence" },
                recommendation: { headline: "Never pay to be hired" },
            }),
            model: "demo",
            createdAt: new Date("2026-02-09T08:15:00Z").toISOString(),
        },
    },
];
//# sourceMappingURL=demo-cases.js.map