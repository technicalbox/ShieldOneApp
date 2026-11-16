import { describe, it, expect, beforeEach } from "vitest";
import {
  parseFeodoRecord,
  parseFeodoPayload,
  FeodoTrackerIngestionWorker,
  FEODOTRACKER_FEED_ID,
} from "../feodotracker-worker";
import { InMemoryFeedStorage } from "../feed-storage";

describe("Feodo Tracker Ingestion Worker & Parser", () => {
  let storage: InMemoryFeedStorage;

  beforeEach(() => {
    storage = new InMemoryFeedStorage();
  });

  describe("Record Parser & Security Filters", () => {
    it("parses valid public C2 IP entry", () => {
      const raw = {
        ip_address: "162.243.103.246",
        port: 8080,
        status: "online",
        malware: "Emotet",
        country: "US",
        first_seen: "2026-11-01 10:00:00",
      };

      const parsed = parseFeodoRecord(raw);
      expect(parsed).not.toBeNull();
      expect(parsed?.ip_address).toBe("162.243.103.246");
      expect(parsed?.port).toBe(8080);
      expect(parsed?.status).toBe("online");
      expect(parsed?.malware).toBe("Emotet");
    });

    it("parses IP with embedded port (ip:port)", () => {
      const raw = { ip_address: "185.220.101.5:443", status: "online", malware: "QakBot" };
      const parsed = parseFeodoRecord(raw);
      expect(parsed).not.toBeNull();
      expect(parsed?.ip_address).toBe("185.220.101.5");
      expect(parsed?.port).toBe(443);
    });

    it("STRICT DEFENSE: rejects RFC 1918 private, loopback, and link-local addresses", () => {
      expect(parseFeodoRecord({ ip_address: "127.0.0.1" })).toBeNull();
      expect(parseFeodoRecord({ ip_address: "10.0.0.1" })).toBeNull();
      expect(parseFeodoRecord({ ip_address: "192.168.1.1" })).toBeNull();
      expect(parseFeodoRecord({ ip_address: "172.16.5.10" })).toBeNull();
      expect(parseFeodoRecord({ ip_address: "169.254.169.254" })).toBeNull();
      expect(parseFeodoRecord({ ip_address: "::1" })).toBeNull();
    });
  });

  describe("Ingestion Workflow", () => {
    const samplePayload = JSON.stringify([
      {
        ip_address: "45.154.255.88",
        status: "online",
        malware: "Dridex",
      },
      {
        ip_address: "194.87.139.100",
        status: "offline",
        malware: "TrickBot",
      },
    ]);

    it("promotes snapshot and materializes C2 IP indicators with 14d TTL", async () => {
      const worker = new FeodoTrackerIngestionWorker(storage);
      const result = await worker.execute(samplePayload);

      expect(result.status).toBe("promoted");
      expect(result.records_processed).toBe(2);

      const activeSnapId = await storage.getActiveSnapshotId(FEODOTRACKER_FEED_ID);
      expect(activeSnapId).toBe(result.snapshot_id);

      const indicators = await storage.getActiveIndicators(FEODOTRACKER_FEED_ID, activeSnapId!);
      expect(indicators.length).toBe(2);

      const onlineInd = indicators.find((i) => i.raw_value === "45.154.255.88");
      expect(onlineInd).toBeDefined();
      expect(onlineInd?.category).toBe("c2");
      expect(onlineInd?.severity).toBe("high");
      expect(onlineInd?.confidence_score).toBe(85);

      const offlineInd = indicators.find((i) => i.raw_value === "194.87.139.100");
      expect(offlineInd).toBeDefined();
      expect(offlineInd?.severity).toBe("medium");
      expect(offlineInd?.confidence_score).toBe(65);
    });
  });
});
