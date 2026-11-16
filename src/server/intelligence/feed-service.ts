import { InMemoryFeedStorage, type IFeedStorage } from "./feed-storage";
import { FirestoreFeedStorage } from "./firestore-feed-storage";
import { BundleCompiler } from "./bundle-compiler";
import { URLHAUS_FEED_ID, URLHAUS_UPSTREAM_FAMILY } from "./urlhaus-worker";
import { THREATFOX_FEED_ID, THREATFOX_UPSTREAM_FAMILY } from "./threatfox-worker";
import { PHISHTANK_FEED_ID, PHISHTANK_UPSTREAM_FAMILY } from "./phishtank-worker";
import { OPENPHISH_FEED_ID, OPENPHISH_UPSTREAM_FAMILY } from "./openphish-worker";
import { MALWAREBAZAAR_FEED_ID, MALWAREBAZAAR_UPSTREAM_FAMILY } from "./malwarebazaar-worker";
import { FEODOTRACKER_FEED_ID, FEODOTRACKER_UPSTREAM_FAMILY } from "./feodotracker-worker";
import { SSLBL_FEED_ID, SSLBL_UPSTREAM_FAMILY } from "./sslbl-worker";
import { MISP_CIRCL_FEED_ID, MISP_BOTVRIJ_FEED_ID, MISP_UPSTREAM_FAMILY } from "./misp-feed-adapter";

/**
 * Creates the authoritative feed storage instance.
 *
 * INVARIANT:
 * In production or when running with the Firestore emulator, persistent
 * `FirestoreFeedStorage` is used. If Firestore is unavailable or unconfigured,
 * it fails closed rather than silently falling back to an empty in-memory database.
 * In-memory storage is reserved strictly for isolated unit tests.
 */
export function createFeedStorage(): IFeedStorage {
  // In production, strictly enforce persistent FirestoreFeedStorage.
  // Never allow in-memory storage fallback in production environments.
  if (process.env.NODE_ENV === "production") {
    return new FirestoreFeedStorage();
  }
  if (process.env.USE_IN_MEMORY_FEED_STORAGE === "true") {
    return new InMemoryFeedStorage();
  }
  if (
    process.env.NODE_ENV === "test" &&
    !process.env.FIRESTORE_EMULATOR_HOST &&
    !process.env.USE_FIRESTORE_FEED_STORAGE
  ) {
    return new InMemoryFeedStorage();
  }
  return new FirestoreFeedStorage();
}

// Singleton storage instance for API routes and admin management
export const sharedFeedStorage: IFeedStorage = createFeedStorage();
export const sharedBundleCompiler = new BundleCompiler(sharedFeedStorage);

/**
 * Ensures default feeds are seeded in feed_registry.
 */
export async function initializeFeedRegistry(storage: IFeedStorage = sharedFeedStorage): Promise<void> {
  const existingUrlhaus = await storage.getFeedSource(URLHAUS_FEED_ID);
  if (!existingUrlhaus) {
    await storage.saveFeedSource({
      id: URLHAUS_FEED_ID,
      name: "abuse.ch URLhaus",
      description: "Malware distribution and payload URLs",
      category: "malware",
      format: "csv",
      url: "https://urlhaus.abuse.ch/downloads/csv_online/",
      homepage_url: "https://urlhaus.abuse.ch/",
      license: "CC0 1.0 Universal",
      attribution: "abuse.ch URLhaus project",
      upstream_family: URLHAUS_UPSTREAM_FAMILY,
      update_interval_hours: 1,
      reliability_score: 0.95,
      sample_count: 500,
      is_probationary: false,
      enabled: true,
      active_snapshot_id: null,
      last_attempt_at: null,
      last_success_at: null,
      last_etag: null,
      last_modified_header: null,
      consecutive_failures: 0,
      health_status: "healthy",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });
  }

  const existingThreatFox = await storage.getFeedSource(THREATFOX_FEED_ID);
  if (!existingThreatFox) {
    await storage.saveFeedSource({
      id: THREATFOX_FEED_ID,
      name: "abuse.ch ThreatFox",
      description: "Malware IOCs and botnet C2 domains/IPs",
      category: "c2",
      format: "json",
      url: "https://threatfox.abuse.ch/export/json/recent/",
      homepage_url: "https://threatfox.abuse.ch/",
      license: "CC0 1.0 Universal",
      attribution: "abuse.ch ThreatFox project",
      upstream_family: THREATFOX_UPSTREAM_FAMILY,
      update_interval_hours: 1,
      reliability_score: 0.95,
      sample_count: 500,
      is_probationary: false,
      enabled: true,
      active_snapshot_id: null,
      last_attempt_at: null,
      last_success_at: null,
      last_etag: null,
      last_modified_header: null,
      consecutive_failures: 0,
      health_status: "healthy",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });
  }

  const existingPhishTank = await storage.getFeedSource(PHISHTANK_FEED_ID);
  if (!existingPhishTank) {
    await storage.saveFeedSource({
      id: PHISHTANK_FEED_ID,
      name: "PhishTank",
      description: "Community-verified phishing URLs and targets",
      category: "phishing",
      format: "json",
      url: "https://data.phishtank.com/data/online-valid.json",
      homepage_url: "https://phishtank.org/",
      license: "CC BY-SA 4.0",
      attribution: "PhishTank / Cisco Talos",
      upstream_family: PHISHTANK_UPSTREAM_FAMILY,
      update_interval_hours: 24,
      reliability_score: 0.90,
      sample_count: 500,
      is_probationary: false,
      enabled: true,
      active_snapshot_id: null,
      last_attempt_at: null,
      last_success_at: null,
      last_etag: null,
      last_modified_header: null,
      consecutive_failures: 0,
      health_status: "healthy",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });
  }

  const existingOpenPhish = await storage.getFeedSource(OPENPHISH_FEED_ID);
  if (!existingOpenPhish) {
    await storage.saveFeedSource({
      id: OPENPHISH_FEED_ID,
      name: "OpenPhish Community",
      description: "Automated phishing URL intelligence stream",
      category: "phishing",
      format: "text",
      url: "https://openphish.com/feed.txt",
      homepage_url: "https://openphish.com/",
      license: "Non-commercial Community Only",
      attribution: "OpenPhish Community",
      upstream_family: OPENPHISH_UPSTREAM_FAMILY,
      update_interval_hours: 12,
      reliability_score: 0.85,
      sample_count: 300,
      is_probationary: false,
      // User Safeguard 2: Disabled by default for commercial distribution
      enabled: false,
      active_snapshot_id: null,
      last_attempt_at: null,
      last_success_at: null,
      last_etag: null,
      last_modified_header: null,
      consecutive_failures: 0,
      health_status: "disabled",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });
  }

  const existingMalwareBazaar = await storage.getFeedSource(MALWAREBAZAAR_FEED_ID);
  if (!existingMalwareBazaar) {
    await storage.saveFeedSource({
      id: MALWAREBAZAAR_FEED_ID,
      name: "abuse.ch MalwareBazaar",
      description: "Cryptographic malware sample hashes (SHA256, SHA1, MD5)",
      category: "malware",
      format: "json",
      url: "https://mb-api.abuse.ch/api/v1/",
      homepage_url: "https://bazaar.abuse.ch/",
      license: "CC0 1.0 Universal",
      attribution: "abuse.ch MalwareBazaar project",
      upstream_family: MALWAREBAZAAR_UPSTREAM_FAMILY,
      update_interval_hours: 1,
      reliability_score: 0.98,
      sample_count: 500,
      is_probationary: false,
      enabled: true,
      active_snapshot_id: null,
      last_attempt_at: null,
      last_success_at: null,
      last_etag: null,
      last_modified_header: null,
      consecutive_failures: 0,
      health_status: "healthy",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });
  }

  const existingFeodo = await storage.getFeedSource(FEODOTRACKER_FEED_ID);
  if (!existingFeodo) {
    await storage.saveFeedSource({
      id: FEODOTRACKER_FEED_ID,
      name: "abuse.ch Feodo Tracker",
      description: "Botnet C2 IP address blocklist (Emotet, Dridex, QakBot)",
      category: "c2",
      format: "json",
      url: "https://feodotracker.abuse.ch/downloads/ipblocklist.json",
      homepage_url: "https://feodotracker.abuse.ch/",
      license: "CC0 1.0 Universal",
      attribution: "abuse.ch Feodo Tracker project",
      upstream_family: FEODOTRACKER_UPSTREAM_FAMILY,
      update_interval_hours: 1,
      reliability_score: 0.96,
      sample_count: 500,
      is_probationary: false,
      enabled: true,
      active_snapshot_id: null,
      last_attempt_at: null,
      last_success_at: null,
      last_etag: null,
      last_modified_header: null,
      consecutive_failures: 0,
      health_status: "healthy",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });
  }

  const existingSslbl = await storage.getFeedSource(SSLBL_FEED_ID);
  if (!existingSslbl) {
    await storage.saveFeedSource({
      id: SSLBL_FEED_ID,
      name: "abuse.ch SSLBL",
      description: "Malicious SSL Certificate SHA1 and JA3 TLS fingerprints",
      category: "c2",
      format: "csv",
      url: "https://sslbl.abuse.ch/blacklist/sslblacklist.csv",
      homepage_url: "https://sslbl.abuse.ch/",
      license: "CC0 1.0 Universal",
      attribution: "abuse.ch SSLBL project",
      upstream_family: SSLBL_UPSTREAM_FAMILY,
      update_interval_hours: 24,
      reliability_score: 0.95,
      sample_count: 500,
      is_probationary: false,
      enabled: true,
      active_snapshot_id: null,
      last_attempt_at: null,
      last_success_at: null,
      last_etag: null,
      last_modified_header: null,
      consecutive_failures: 0,
      health_status: "healthy",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });
  }

  const existingMispCircl = await storage.getFeedSource(MISP_CIRCL_FEED_ID);
  if (!existingMispCircl) {
    await storage.saveFeedSource({
      id: MISP_CIRCL_FEED_ID,
      name: "CIRCL MISP OSINT",
      description: "Computer Incident Response Center Luxembourg OSINT Feed",
      category: "malware",
      format: "json",
      url: "https://www.circl.lu/doc/misp/feed-osint/",
      homepage_url: "https://www.circl.lu/",
      license: "CC0 1.0 OSINT",
      attribution: "CIRCL Luxembourg",
      upstream_family: MISP_UPSTREAM_FAMILY,
      update_interval_hours: 24,
      reliability_score: 0.88,
      sample_count: 500,
      is_probationary: false,
      enabled: true,
      active_snapshot_id: null,
      last_attempt_at: null,
      last_success_at: null,
      last_etag: null,
      last_modified_header: null,
      consecutive_failures: 0,
      health_status: "healthy",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });
  }

  const existingMispBotvrij = await storage.getFeedSource(MISP_BOTVRIJ_FEED_ID);
  if (!existingMispBotvrij) {
    await storage.saveFeedSource({
      id: MISP_BOTVRIJ_FEED_ID,
      name: "Botvrij.eu MISP OSINT",
      description: "Botvrij community cyber threat intelligence feed",
      category: "c2",
      format: "json",
      url: "https://www.botvrij.eu/data/feed-osint/",
      homepage_url: "https://www.botvrij.eu/",
      license: "CC0 1.0 OSINT",
      attribution: "Botvrij.eu",
      upstream_family: MISP_UPSTREAM_FAMILY,
      update_interval_hours: 24,
      reliability_score: 0.86,
      sample_count: 400,
      is_probationary: false,
      enabled: true,
      active_snapshot_id: null,
      last_attempt_at: null,
      last_success_at: null,
      last_etag: null,
      last_modified_header: null,
      consecutive_failures: 0,
      health_status: "healthy",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });
  }
}
