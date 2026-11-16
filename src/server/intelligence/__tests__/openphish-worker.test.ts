import { describe, it, expect, beforeEach } from "vitest";
import {
  parseOpenPhishLine,
  parseOpenPhishPayload,
  OpenPhishIngestionWorker,
  OPENPHISH_FEED_ID,
} from "../openphish-worker";
import { InMemoryFeedStorage } from "../feed-storage";

describe("OpenPhish Ingestion Worker & Parser", () => {
  let storage: InMemoryFeedStorage;

  beforeEach(() => {
    storage = new InMemoryFeedStorage();
  });

  describe("Line Parser", () => {
    it("skips comments and empty lines", () => {
      expect(parseOpenPhishLine("")).toBeNull();
      expect(parseOpenPhishLine("   ")).toBeNull();
      expect(parseOpenPhishLine("# OpenPhish community feed")).toBeNull();
    });

    it("accepts valid http and https URLs", () => {
      expect(parseOpenPhishLine("https://fake-login.example.com/auth")).toBe(
        "https://fake-login.example.com/auth"
      );
      expect(parseOpenPhishLine("http://phish.net/login.php?user=1")).toBe(
        "http://phish.net/login.php?user=1"
      );
    });

    it("rejects non-URL strings", () => {
      expect(parseOpenPhishLine("not_a_url")).toBeNull();
      expect(parseOpenPhishLine("ftp://server.example.com")).toBeNull();
    });
  });

  describe("Ingestion Workflow", () => {
    const sampleFeed = [
      "# OpenPhish Community Feed",
      "https://phish1.example.com/login",
      "http://phish2.example.net/account/verify",
      "https://phish3.example.org/secure",
    ].join("\n");

    it("promotes snapshot and materializes phishing indicators with 12h TTL", async () => {
      const worker = new OpenPhishIngestionWorker(storage);
      const result = await worker.execute(sampleFeed);

      expect(result.status).toBe("promoted");
      expect(result.records_processed).toBe(3);

      const activeSnapId = await storage.getActiveSnapshotId(OPENPHISH_FEED_ID);
      expect(activeSnapId).toBe(result.snapshot_id);

      const indicators = await storage.getActiveIndicators(OPENPHISH_FEED_ID, activeSnapId!);
      expect(indicators.length).toBe(3);

      const ind = indicators[0];
      expect(ind.category).toBe("phishing");
      expect(ind.feed_id).toBe(OPENPHISH_FEED_ID);
      expect(ind.confidence_score).toBe(75);

      // Verify TTL is approx 12 hours from now
      const expMs = new Date(ind.expires_at).getTime();
      const nowMs = Date.now();
      expect(expMs - nowMs).toBeLessThanOrEqual(12 * 3600 * 1000 + 5000);
      expect(expMs - nowMs).toBeGreaterThanOrEqual(12 * 3600 * 1000 - 5000);
    });
  });
});
