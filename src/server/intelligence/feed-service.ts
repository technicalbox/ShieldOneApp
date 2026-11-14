import { InMemoryFeedStorage, type IFeedStorage } from "./feed-storage";
import { BundleCompiler } from "./bundle-compiler";
import { URLHAUS_FEED_ID, URLHAUS_UPSTREAM_FAMILY } from "./urlhaus-worker";
import { THREATFOX_FEED_ID, THREATFOX_UPSTREAM_FAMILY } from "./threatfox-worker";

// Singleton storage instance for API routes and admin management
export const sharedFeedStorage: IFeedStorage = new InMemoryFeedStorage();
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
      format: "csv",
      url: "https://threatfox.abuse.ch/export/csv/recent/",
      homepage_url: "https://threatfox.abuse.ch/",
      license: "CC0 1.0 Universal",
      attribution: "abuse.ch ThreatFox project",
      upstream_family: THREATFOX_UPSTREAM_FAMILY,
      update_interval_hours: 2,
      reliability_score: 0.92,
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

