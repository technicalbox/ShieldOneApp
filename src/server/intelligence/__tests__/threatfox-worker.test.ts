import { describe, it, expect, beforeEach } from "vitest";
import {
  ThreatFoxIngestionWorker,
  parseThreatFoxCsvLine,
  parseThreatFoxPayload,
  normalizeThreatFoxIoc,
  mapThreatFoxCategory,
  THREATFOX_FEED_ID,
  THREATFOX_UPSTREAM_FAMILY,
} from "../threatfox-worker";
import { InMemoryFeedStorage } from "../feed-storage";

describe("Stage 2.6.3 — ThreatFox Ingestion Worker", () => {
  let storage: InMemoryFeedStorage;

  const sampleCsv = `# ThreatFox CSV export
"first_seen_utc","ioc_id","ioc_value","ioc_type","threat_type","fk_malware","malware_alias","malware_printable","last_seen_utc","confidence_level","reference","tags","anonymous","reporter"
"2026-11-13 10:00:00","1001","198.51.100.23:8080","ip:port","botnet_cc","win.cobalt_strike","Cobalt Strike","Cobalt Strike","2026-11-13 10:00:00","100","https://example.com/ref","CobaltStrike,c2","0","abuse_ch"
"2026-11-13 10:05:00","1002","https://evil-c2.example.com/payload.exe?bot=1&id=99#frag","url","payload_delivery","elf.mirai","Mirai","Mirai","2026-11-13 10:05:00","90","https://example.com/ref2","Mirai","0","abuse_ch"
"2026-11-13 10:10:00","1003","bad-c2-domain.test:443","domain:port","botnet_cc","win.asyncrat","AsyncRAT","AsyncRAT","2026-11-13 10:10:00","75","https://example.com/ref3","AsyncRAT","0","abuse_ch"
`;

  const sampleJson = JSON.stringify({
    query_status: "ok",
    data: [
      {
        id: "2001",
        ioc: "203.0.113.50:443",
        ioc_type: "ip:port",
        threat_type: "botnet_cc",
        malware_printable: "Cobalt Strike",
        confidence_level: 95,
        first_seen_utc: "2026-11-13 11:00:00",
        reporter: "abuse_ch",
      },
      {
        id: "2002",
        ioc: "https://malicious-drop.net/stage2.bin?key=secret&v=1",
        ioc_type: "url",
        threat_type: "payload_delivery",
        malware_printable: "AgentTesla",
        confidence_level: 80,
        first_seen_utc: "2026-11-13 11:05:00",
        reporter: "abuse_ch",
      },
    ],
  });

  beforeEach(() => {
    storage = new InMemoryFeedStorage();
  });

  describe("ThreatFox Line and Payload Parsers", () => {
    it("parses CSV lines correctly", () => {
      const line = `"2026-11-13 10:00:00","1001","198.51.100.23:8080","ip:port","botnet_cc","win.cobalt_strike","Cobalt Strike","Cobalt Strike","2026-11-13 10:00:00","100","https://example.com/ref","CobaltStrike,c2","0","abuse_ch"`;
      const parsed = parseThreatFoxCsvLine(line);
      expect(parsed).not.toBeNull();
      expect(parsed?.id).toBe("1001");
      expect(parsed?.ioc_value).toBe("198.51.100.23:8080");
      expect(parsed?.ioc_type).toBe("ip:port");
      expect(parsed?.threat_type).toBe("botnet_cc");
      expect(parsed?.confidence_level).toBe(100);
    });

    it("parses JSON payload correctly", () => {
      const result = parseThreatFoxPayload(sampleJson);
      expect(result.items.length).toBe(2);
      expect(result.malformedCount).toBe(0);
      expect(result.items[0].ioc_value).toBe("203.0.113.50:443");
      expect(result.items[1].ioc_type).toBe("url");
    });

    it("normalizes IOC types into standard indicator types and lookup keys", () => {
      const normIp = normalizeThreatFoxIoc("198.51.100.23:8080", "ip:port");
      expect(normIp).toEqual({ indicatorType: "ip", lookupValue: "198.51.100.23" });

      const normDomain = normalizeThreatFoxIoc("bad-c2-domain.test:443", "domain:port");
      expect(normDomain).toEqual({ indicatorType: "domain", lookupValue: "bad-c2-domain.test" });

      const normUrl = normalizeThreatFoxIoc("https://evil-c2.example.com/payload.exe?bot=1&id=99#frag", "url");
      expect(normUrl?.indicatorType).toBe("url");
      // Frag stripped, query preserved exactly
      expect(normUrl?.lookupValue).toBe("https://evil-c2.example.com/payload.exe?bot=1&id=99");
    });
  });

  describe("Scope and Lineage Invariants", () => {
    it("maps botnet_cc to c2 and payload_delivery to malware, NEVER phishing or scam", () => {
      expect(mapThreatFoxCategory("botnet_cc")).toBe("c2");
      expect(mapThreatFoxCategory("payload_delivery")).toBe("malware");
      expect(mapThreatFoxCategory("phishing")).toBe("malware"); // Invariant: ThreatFox scope is strictly malware/c2
      expect(mapThreatFoxCategory("anything_else")).toBe("malware");
    });

    it("assigns upstream_family = 'abusech' to all observations and indicators", async () => {
      const worker = new ThreatFoxIngestionWorker(storage, "test-worker");
      const res = await worker.execute(sampleCsv);
      expect(res.status).toBe("promoted");

      // Verify active snapshot
      const activeSnapId = await storage.getActiveSnapshotId(THREATFOX_FEED_ID);
      expect(activeSnapId).toBe(res.snapshot_id);

      // Verify materialized indicators have primary_family abusech
      const indicators = await storage.getActiveIndicators(THREATFOX_FEED_ID, res.snapshot_id);
      expect(indicators.length).toBe(3);
      for (const ind of indicators) {
        expect(ind.primary_family).toBe("abusech");
        expect(ind.independent_families_count).toBe(1);
        expect(["malware", "c2"]).toContain(ind.category);
      }

      // Verify observations have upstream_family abusech
      const observations = await storage.getObservationsForSnapshot(THREATFOX_FEED_ID, res.snapshot_id);
      expect(observations.length).toBe(3);
      for (const obs of observations) {
        expect(obs.upstream_family).toBe("abusech");
      }
    });
  });

  describe("Ingestion Pipeline & Promotion", () => {
    it("promotes snapshot atomically and rejects invalid data > 5%", async () => {
      const badCsv = `# Bad feed with high malformation
"broken_line_1"
"broken_line_2"
"broken_line_3"
"2026-11-13 10:00:00","1001","198.51.100.23:8080","ip:port","botnet_cc","Cobalt Strike","","","","100","","","0","abuse_ch"
`;
      const worker = new ThreatFoxIngestionWorker(storage, "worker-gate");
      const res = await worker.execute(badCsv);
      expect(res.status).toBe("failed");
      expect(res.error).toMatch(/Malformed rate exceeded 5%/);
    });

    it("enforces fencing generations against stale worker commits", async () => {
      const lockA = await storage.acquireLock(THREATFOX_FEED_ID, "worker-A", 60000);
      expect(lockA.lock_generation).toBe(1);

      // Worker B steals lock with forceTakeover
      const lockB = await storage.acquireLock(THREATFOX_FEED_ID, "worker-B", 60000, true);
      expect(lockB.lock_generation).toBe(2);

      // Worker A attempts write with stale generation 1
      await expect(
        storage.stageRecordsBatch(THREATFOX_FEED_ID, "0".repeat(64), 1, [], {
          feed_id: THREATFOX_FEED_ID,
          snapshot_id: "0".repeat(64),
          lock_generation: 1,
          last_processed_line: 5,
          records_processed: 5,
          updated_at: new Date().toISOString(),
        })
      ).rejects.toThrow(/Stale fencing token/);
    });
  });
});
