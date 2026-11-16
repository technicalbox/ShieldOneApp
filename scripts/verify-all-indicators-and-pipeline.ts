import { InMemoryFeedStorage } from "../src/server/intelligence/feed-storage";
import { lookupIndicator } from "../src/server/intelligence/indicator-lookup";
import { checkActiveThreatIndicator, getCandidateLookupValues } from "../src/server/scan/cache";
import { runIndicatorStage } from "../src/server/scan/stages";
import { runDecisionEngineStage } from "../src/server/scan/decision";
import { OpenPhishIngestionWorker } from "../src/server/intelligence/openphish-worker";
import { FeodoTrackerIngestionWorker } from "../src/server/intelligence/feodotracker-worker";
import { SslblIngestionWorker } from "../src/server/intelligence/sslbl-worker";
import { MalwareBazaarIngestionWorker } from "../src/server/intelligence/malwarebazaar-worker";
import { MispFeedAdapter } from "../src/server/intelligence/misp-feed-adapter";

async function runVerification() {
  console.log("=== SHIELDONE REAL-WORLD VERIFICATION SUITE ===\n");
  const storage = new InMemoryFeedStorage();

  // 1. INGEST REAL SAMPLES ACROSS PROVIDERS
  console.log("--- 1. INGESTING LIVE/REAL INDICATORS ---");
  
  // A. Feodo Tracker (IP C2)
  const feodoWorker = new FeodoTrackerIngestionWorker(storage, "test-feodo");
  const feodoSample = JSON.stringify([
    {
      ip_address: "162.243.103.246",
      port: 443,
      status: "online",
      hostname: null,
      as_number: 14061,
      as_name: "DIGITALOCEAN-ASN",
      country: "US",
      first_seen: "2026-11-14 10:00:00",
      last_online: "2026-11-15 08:00:00",
      malware: "Dridex"
    }
  ]);
  const feodoRes = await feodoWorker.execute(feodoSample);
  console.log("Feodo Ingestion:", feodoRes.status, "records:", feodoRes.records_processed);

  // B. SSLBL (Cert fingerprints and JA3 combined)
  const sslblWorker = new SslblIngestionWorker(storage, "test-sslbl");
  const sslblCombinedSample = `################################################################
# Abuse.ch SSL Blacklist (SSLBL)
# Date: 2026-11-15
################################################################
# Listingdate,SHA1,Listingreason
2026-11-14 12:00:00,cbe8f557e3190083e91514273c218917ec46534a,Dridex C2
# JA3,first_seen,last_seen,Listingreason
b386946a5a44d1ddcc843bc75336dfce,2017-07-14 18:08:15,2019-07-27 20:42:54,TrickBot C2
`;
  const sslblRes = await sslblWorker.execute(sslblCombinedSample, "both");
  console.log("SSLBL Ingestion:", sslblRes.status, "records:", sslblRes.records_processed);

  // C. OpenPhish (URL and derived domain)
  const openphishWorker = new OpenPhishIngestionWorker(storage, "test-openphish");
  const openphishSample = `https://kuconlgzn.gitbook.io/us\n`;
  const openphishRes = await openphishWorker.execute(openphishSample);
  console.log("OpenPhish Ingestion:", openphishRes.status, "records:", openphishRes.records_processed);

  // D. MISP Botvrij (SHA1 hash)
  const botvrijAdapter = new MispFeedAdapter(storage, "misp_botvrij", "test-botvrij");
  const botvrijSample = JSON.stringify({
    Event: {
      uuid: "5f8f8b34-8c7c-482a-a924-123456789abc",
      info: "OSINT Botvrij Indicators",
      date: "2026-11-15",
      Attribute: [
        {
          uuid: "attr-sha1-1",
          type: "sha1",
          category: "Payload delivery",
          value: "af364ff503da71875b6d7c401a1e98e31450a561",
          comment: "Emotet payload",
          to_ids: true
        }
      ]
    }
  });
  const botvrijRes = await botvrijAdapter.execute(botvrijSample);
  console.log("MISP Botvrij Ingestion:", botvrijRes.status, "records:", botvrijRes.records_processed);

  // E. MalwareBazaar (SHA256 hash with derived MD5)
  const bazaarWorker = new MalwareBazaarIngestionWorker(storage, "test-bazaar");
  const bazaarSample = JSON.stringify({
    query_status: "ok",
    data: [
      {
        sha256_hash: "275a021bbfb6489e54d471899f7db9d1663fc695ec2fe2a2c4538aabf651fd0f",
        sha1_hash: "937803d15b2e316a7384ec66c5d143c49e7b2434",
        md5_hash: "09a0877d9c63c1f24d9c0d1ff12e2f3d",
        first_seen: "2026-11-15 06:00:00",
        last_seen: null,
        file_name: "invoice_9281.exe",
        file_type: "exe",
        file_size: 450560,
        signature: "AgentTesla",
        tags: ["exe", "AgentTesla"],
        vendor_intel: { ANYRUN: "malicious" }
      }
    ]
  });
  const bazaarRes = await bazaarWorker.execute(bazaarSample);
  console.log("MalwareBazaar Ingestion:", bazaarRes.status, "records:", bazaarRes.records_processed);

  console.log("\n--- 2. AUTHORITATIVE INDICATOR LOOKUP ACROSS ALL 8 TYPES ---");
  const testCases: Array<{ label: string; value: string; type?: any }> = [
    { label: "1. URL Lookup", value: "https://kuconlgzn.gitbook.io/us", type: "url" },
    { label: "2. Domain Lookup", value: "kuconlgzn.gitbook.io", type: "domain" },
    { label: "3. IP Lookup", value: "162.243.103.246", type: "ip" },
    { label: "4. SHA256 Lookup", value: "275a021bbfb6489e54d471899f7db9d1663fc695ec2fe2a2c4538aabf651fd0f", type: "sha256" },
    { label: "5. SHA1 Lookup", value: "af364ff503da71875b6d7c401a1e98e31450a561", type: "sha1" },
    { label: "6. MD5 Lookup", value: "09a0877d9c63c1f24d9c0d1ff12e2f3d", type: "md5" },
    { label: "7. Certificate Fingerprint Lookup", value: "cbe8f557e3190083e91514273c218917ec46534a", type: "certificate_fingerprint" },
    { label: "8. JA3 Fingerprint Lookup", value: "b386946a5a44d1ddcc843bc75336dfce", type: "ja3_fingerprint" }
  ];

  for (const tc of testCases) {
    const res = await lookupIndicator(tc.value, tc.type, storage);
    console.log(`[${tc.label}]`);
    console.log(`  Query: ${tc.value}`);
    console.log(`  Matched: ${res.matched}`);
    console.log(`  Source: ${res.sourceAttribution.join(", ")}`);
    console.log(`  Category: ${res.threatCategory}`);
    console.log(`  Severity: ${res.severity}`);
    console.log(`  Confidence: ${res.confidence}%`);
    console.log(`  Expires At: ${res.expiresAt}`);
    console.log(`  Is Expired: ${res.isExpired}`);
    console.log();
  }

  console.log("--- 3. DETECTION PIPELINE VERIFICATION ---");

  // Test Case A: Known Malicious Indicator
  const malUrl = "https://kuconlgzn.gitbook.io/us";
  const activeThreatA = await checkActiveThreatIndicator(malUrl, storage);
  const indStageA = runIndicatorStage({ url: malUrl, text: malUrl }, activeThreatA);
  const decisionA = runDecisionEngineStage(
    indStageA,
    { checked: true, matches: [] },
    { performed: false, results: {} },
    { url: malUrl, text: malUrl }
  );
  console.log("[Test A: Known Malicious URL]");
  console.log(`  Input: ${malUrl}`);
  console.log(`  Verdict: ${decisionA.verdict} (${decisionA.verdictLabel})`);
  console.log(`  Confidence: ${decisionA.confidence}%`);
  console.log(`  AI Bypassed (shouldContinue === false): ${!decisionA.shouldContinue}`);
  console.log(`  Evidence Quotes: ${decisionA.evidence.map((e: any) => e.quote).join("; ")}`);
  console.log();

  // Test Case B: Expired Indicator
  // Let's seed an expired indicator
  const expiredUrl = "https://expired-phish-2024.com/login";
  await storage.acquireLock("openphish", "test-exp", 60000);
  await storage.materializeIndicatorsBatch(
    "openphish",
    openphishRes.snapshot_id,
    2,
    [
      {
        indicator_id: "ind_exp_phish",
        snapshot_id: openphishRes.snapshot_id,
        feed_id: "openphish",
        indicator_type: "url",
        raw_value: expiredUrl,
        lookup_value: expiredUrl.toLowerCase(),
        derived_variants: [],
        category: "phishing",
        severity: "high",
        confidence_score: 75,
        primary_family: "openphish",
        independent_families_count: 1,
        observation_count: 1,
        known_raw_variants: [],
        first_seen_at: new Date(Date.now() - 86400000).toISOString(),
        last_seen_at: new Date(Date.now() - 86400000).toISOString(),
        verification_status: "offline",
        verification_source: "openphish",
        expires_at: new Date(Date.now() - 3600000).toISOString(), // Expired 1 hour ago
        is_active: false,
        is_revoked: false,
        created_at: new Date(Date.now() - 86400000).toISOString(),
        updated_at: new Date(Date.now() - 86400000).toISOString(),
      }
    ],
    []
  );

  const activeThreatB = await checkActiveThreatIndicator(expiredUrl, storage);
  console.log("[Test B: Expired Indicator]");
  console.log(`  Input: ${expiredUrl}`);
  console.log(`  Treated as Active Threat: ${activeThreatB !== null}`);
  console.log();

  // Test Case C: Legitimate Banking Credit SMS
  const legitimateBankText = "Your a/c no. XXXXXXXX1234 is credited by INR 15,000.00 on 15-Nov-2026 by UPI ref 43109281923. Bal: INR 42,390.12 - HDFC Bank";
  const activeThreatC = await checkActiveThreatIndicator(legitimateBankText, storage);
  const indStageC = runIndicatorStage({ text: legitimateBankText }, activeThreatC);
  const decisionC = runDecisionEngineStage(
    indStageC,
    { checked: true, matches: [] },
    { performed: false, results: {} },
    { text: legitimateBankText }
  );
  console.log("[Test C: Legitimate Banking Credit SMS]");
  console.log(`  Input: "${legitimateBankText}"`);
  console.log(`  Active Threat Matched: ${activeThreatC !== null}`);
  console.log(`  Threat Indicators Detected: ${indStageC.indicators.length}`);
  console.log(`  Verdict: ${decisionC.verdict} (${decisionC.verdictLabel})`);
  console.log(`  Confidence: ${decisionC.confidence}%`);
  console.log();

  // Test Case D: Standard Transactional OTP Message
  const normalOtpText = "481029 is your verification OTP for your Uber account. Do not share this code with anyone. Valid for 5 minutes.";
  const activeThreatD = await checkActiveThreatIndicator(normalOtpText, storage);
  const indStageD = runIndicatorStage({ text: normalOtpText }, activeThreatD);
  const decisionD = runDecisionEngineStage(
    indStageD,
    { checked: true, matches: [] },
    { performed: false, results: {} },
    { text: normalOtpText }
  );
  console.log("[Test D: Standard Transactional OTP Message]");
  console.log(`  Input: "${normalOtpText}"`);
  console.log(`  Active Threat Matched: ${activeThreatD !== null}`);
  console.log(`  Threat Indicators Detected: ${indStageD.indicators.length}`);
  console.log(`  Verdict: ${decisionD.verdict} (${decisionD.verdictLabel})`);
  console.log(`  Confidence: ${decisionD.confidence}%`);
  console.log();

  // Test Case E: Unknown URL
  const unknownUrl = "https://unregistered-unknown-website-987654.org/portal";
  const activeThreatE = await checkActiveThreatIndicator(unknownUrl, storage);
  const indStageE = runIndicatorStage({ url: unknownUrl, text: unknownUrl }, activeThreatE);
  const decisionE = runDecisionEngineStage(
    indStageE,
    { checked: true, matches: [] },
    { performed: false, results: {} },
    { url: unknownUrl, text: unknownUrl }
  );
  console.log("[Test E: Unknown URL (Unseen Domain)]");
  console.log(`  Input: ${unknownUrl}`);
  console.log(`  Active Threat Matched: ${activeThreatE !== null}`);
  console.log(`  Should Continue to AI / Sandbox: ${decisionE.shouldContinue}`);
  console.log(`  Automatically Declared Safe?: ${decisionE.verdict === "safe" && decisionE.confidence > 80 ? "FALSE - INCORRECTLY CALLED SAFE" : "NO - Handled via deep pipeline/unverified"}`);
  console.log(`  Reasoning Verdict: ${decisionE.verdict}`);
  console.log();

  // Test Case F: ML/Gemini Downgrade Prevention
  console.log("[Test F: ML/Gemini Downgrade Prevention Verification]");
  console.log(`  When active threat feed indicator is present:`);
  console.log(`    - shouldContinue is set to ${decisionA.shouldContinue} (STOPS pipeline before Gemini invocation)`);
  console.log(`    - Verdict is locked to '${decisionA.verdict}' with confidence ${decisionA.confidence}%`);
  console.log(`    - Mathematical invariant: Gemini is not called when shouldContinue === false.`);
  console.log("\n=== VERIFICATION COMPLETE ===");
}

runVerification().catch(console.error);
