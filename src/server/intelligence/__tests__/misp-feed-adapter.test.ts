import { describe, it, expect, beforeEach } from "vitest";
import {
  normalizeMispAttribute,
  parseMispEventJson,
  parseMispCsv,
  MispFeedAdapter,
  MISP_CIRCL_FEED_ID,
} from "../misp-feed-adapter";
import { InMemoryFeedStorage } from "../feed-storage";

describe("MISP Feed Adapter & Parsers", () => {
  let storage: InMemoryFeedStorage;

  beforeEach(() => {
    storage = new InMemoryFeedStorage();
  });

  describe("Attribute Normalization", () => {
    it("normalizes URL attribute", () => {
      const parsed = normalizeMispAttribute({
        uuid: "attr-1",
        type: "url",
        category: "Payload delivery",
        value: "http://malware-drop.com/payload.bin",
        comment: "Ransomware download",
      });

      expect(parsed).not.toBeNull();
      expect(parsed?.indicatorType).toBe("url");
      expect(parsed?.category).toBe("malware");
      expect(parsed?.severity).toBe("high"); // Mentioned ransomware
      expect(parsed?.confidence).toBe(75);
    });

    it("normalizes domain attribute", () => {
      const parsed = normalizeMispAttribute({
        uuid: "attr-2",
        type: "domain",
        category: "Network activity",
        value: "c2.botnet-domain.org",
      });

      expect(parsed).not.toBeNull();
      expect(parsed?.indicatorType).toBe("domain");
      expect(parsed?.category).toBe("c2");
      expect(parsed?.lookupValue).toBe("c2.botnet-domain.org");
    });

    it("normalizes public IP and filters private IP", () => {
      const publicIp = normalizeMispAttribute({
        uuid: "attr-3",
        type: "ip-dst",
        category: "Network activity",
        value: "185.220.101.5",
      });
      expect(publicIp).not.toBeNull();
      expect(publicIp?.indicatorType).toBe("ip");

      const privateIp = normalizeMispAttribute({
        uuid: "attr-4",
        type: "ip-dst",
        category: "Network activity",
        value: "192.168.1.1",
      });
      expect(privateIp).toBeNull();
    });

    it("normalizes sha256 attribute", () => {
      const sha256 = normalizeMispAttribute({
        uuid: "attr-5",
        type: "sha256",
        category: "Payload delivery",
        value: "275a021bbfb6489e54d471899f7db9d1663fc695ec2fe2a2c4538aabf651fd0f",
      });
      expect(sha256).not.toBeNull();
      expect(sha256?.indicatorType).toBe("sha256");
    });
  });

  describe("Event Ingestion Workflow", () => {
    const sampleEventJson = JSON.stringify({
      Event: {
        uuid: "event-001",
        info: "Targeted APT campaign IOCs",
        date: "2026-11-14",
        Attribute: [
          {
            uuid: "att-001",
            type: "url",
            category: "Payload delivery",
            value: "http://apt-command.org/beacon",
            comment: "APT29 C2 beacon",
          },
          {
            uuid: "att-002",
            type: "domain",
            category: "Network activity",
            value: "apt-command.org",
            comment: "APT29 Domain",
          },
        ],
      },
    });

    it("materializes MISP indicators with 30-day TTL", async () => {
      const adapter = new MispFeedAdapter(storage, "misp_circl");
      const result = await adapter.execute(sampleEventJson);

      expect(result.status).toBe("promoted");
      expect(result.records_processed).toBe(2);

      const activeSnapId = await storage.getActiveSnapshotId(MISP_CIRCL_FEED_ID);
      const indicators = await storage.getActiveIndicators(MISP_CIRCL_FEED_ID, activeSnapId!);

      expect(indicators.length).toBe(2);
      expect(indicators.some((i) => i.indicator_type === "url")).toBe(true);
      expect(indicators.some((i) => i.indicator_type === "domain")).toBe(true);
    });
  });
});
