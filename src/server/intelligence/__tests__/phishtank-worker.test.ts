import { describe, it, expect, beforeEach } from "vitest";
import {
  parsePhishTankRecord,
  parsePhishTankPayload,
  PhishTankIngestionWorker,
  PHISHTANK_FEED_ID,
} from "../phishtank-worker";
import { InMemoryFeedStorage } from "../feed-storage";

describe("PhishTank Ingestion Worker & Parser", () => {
  let storage: InMemoryFeedStorage;

  beforeEach(() => {
    storage = new InMemoryFeedStorage();
  });

  describe("Record Parser", () => {
    it("skips null, empty or invalid records", () => {
      expect(parsePhishTankRecord(null)).toBeNull();
      expect(parsePhishTankRecord({})).toBeNull();
      expect(parsePhishTankRecord({ url: "ftp://not-http.example.com" })).toBeNull();
    });

    it("parses verified online phishing entry", () => {
      const raw = {
        phish_id: 1001,
        url: "http://phish.example.com/paypal/login.php",
        submission_time: "2026-11-14T10:00:00Z",
        verified: "yes",
        verification_time: "2026-11-14T10:30:00Z",
        online: "yes",
        target: "PayPal",
      };

      const parsed = parsePhishTankRecord(raw);
      expect(parsed).not.toBeNull();
      expect(parsed?.phish_id).toBe("1001");
      expect(parsed?.url).toBe("http://phish.example.com/paypal/login.php");
      expect(parsed?.verified).toBe(true);
      expect(parsed?.online).toBe(true);
      expect(parsed?.target).toBe("PayPal");
    });

    it("parses unverified phishing entry with boolean verified", () => {
      const raw = {
        phish_id: "1002",
        url: "https://suspicious-bank.net/login",
        submission_time: "2026-11-14T11:00:00Z",
        verified: false,
        online: true,
        target: "HDFC Bank",
      };

      const parsed = parsePhishTankRecord(raw);
      expect(parsed).not.toBeNull();
      expect(parsed?.verified).toBe(false);
      expect(parsed?.online).toBe(true);
    });
  });

  describe("Payload Ingestion Workflow", () => {
    const samplePayload = JSON.stringify([
      {
        phish_id: "2001",
        url: "http://paypal-verification-alert.com/signin",
        submission_time: "2026-11-14T12:00:00Z",
        verified: "yes",
        online: "yes",
        target: "PayPal",
      },
      {
        phish_id: "2002",
        url: "https://secure-chase-update.info/auth/login",
        submission_time: "2026-11-14T12:05:00Z",
        verified: "yes",
        online: "yes",
        target: "Chase",
      },
    ]);

    it("stages, materializes, and promotes valid PhishTank payload", async () => {
      const worker = new PhishTankIngestionWorker(storage);
      const result = await worker.execute(samplePayload);

      expect(result.status).toBe("promoted");
      expect(result.records_processed).toBe(2);
      expect(result.malformed_records).toBe(0);

      const activeSnapId = await storage.getActiveSnapshotId(PHISHTANK_FEED_ID);
      expect(activeSnapId).toBe(result.snapshot_id);

      const indicators = await storage.getActiveIndicators(PHISHTANK_FEED_ID, activeSnapId!);
      expect(indicators.length).toBe(2);

      const first = indicators[0];
      expect(first.category).toBe("phishing");
      expect(first.feed_id).toBe(PHISHTANK_FEED_ID);
      expect(first.severity).toBe("high");
      expect(first.confidence_score).toBe(85);
      expect(first.derived_variants.some((v) => v.type === "subdomain_variant")).toBe(true);
    });

    it("aborts and marks snapshot failed if malformed rate exceeds 5%", async () => {
      const badRecords = Array.from({ length: 30 }, (_, i) => ({
        phish_id: String(i),
        url: "not_a_valid_url",
      }));
      const payload = JSON.stringify(badRecords);

      const worker = new PhishTankIngestionWorker(storage);
      const result = await worker.execute(payload);

      expect(result.status).toBe("failed");
      expect(result.error).toContain("malformed");
    });
  });
});
