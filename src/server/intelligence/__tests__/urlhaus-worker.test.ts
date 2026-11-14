import { describe, it, expect, beforeEach } from "vitest";
import {
  parseUrlhausCsvLine,
  UrlhausIngestionWorker,
  URLHAUS_FEED_ID,
} from "../urlhaus-worker";
import { InMemoryFeedStorage } from "../feed-storage";

describe("Stage 2.6.2 — URLhaus Ingestion Worker & Checkpoint Management", () => {
  let storage: InMemoryFeedStorage;

  beforeEach(() => {
    storage = new InMemoryFeedStorage();
  });

  describe("URLhaus CSV Line Parser", () => {
    it("skips comments and empty lines", () => {
      expect(parseUrlhausCsvLine("")).toBeNull();
      expect(parseUrlhausCsvLine("   ")).toBeNull();
      expect(parseUrlhausCsvLine("# id,dateadded,url,url_status...")).toBeNull();
      expect(parseUrlhausCsvLine("# Copyright abuse.ch")).toBeNull();
    });

    it("correctly parses valid CSV data line", () => {
      const line =
        '"1001","2026-11-14 00:00:00","https://malware.example/bin/payload.exe?v=1","online","2026-11-14 00:00:00","malware_download","exe,Mozi","https://urlhaus.abuse.ch/url/1001/","reporter1"';
      const parsed = parseUrlhausCsvLine(line);

      expect(parsed).not.toBeNull();
      expect(parsed?.id).toBe("1001");
      expect(parsed?.url).toBe("https://malware.example/bin/payload.exe?v=1");
      expect(parsed?.url_status).toBe("online");
      expect(parsed?.threat).toBe("malware_download");
      expect(parsed?.tags).toEqual(["exe", "Mozi"]);
      expect(parsed?.reporter).toBe("reporter1");
    });

    it("rejects malformed lines without valid HTTP/HTTPS URLs", () => {
      const badLine1 = '"1002","2026-11-14","not_a_url","online"';
      const badLine2 = '"1003","2026-11-14","ftp://malware.example/bin","online","2026-11-14","threat","tags","link","rep"';

      expect(parseUrlhausCsvLine(badLine1)).toBeNull();
      expect(parseUrlhausCsvLine(badLine2)).toBeNull();
    });
  });

  describe("Ingestion Execution & Active Promotion", () => {
    const sampleCsv = [
      "# abuse.ch URLhaus online CSV feed",
      "# id,dateadded,url,url_status,last_online,threat,tags,urlhaus_link,reporter",
      '"1","2026-11-14 00:00:00","https://example.com/trojan1.exe?k=1","online","2026-11-14 00:00:00","malware_download","exe","https://urlhaus.abuse.ch/url/1/","alice"',
      '"2","2026-11-14 00:00:00","https://example.com/dropper.dll?k=2","online","2026-11-14 00:00:00","malware_download","dll","https://urlhaus.abuse.ch/url/2/","bob"',
      '"3","2026-11-14 00:00:00","https://example.com/miner.sh","offline","2026-11-13 12:00:00","malware_download","elf,bash","https://urlhaus.abuse.ch/url/3/","charlie"',
    ].join("\n");

    it("executes complete staging, validation, materialization and atomic promotion", async () => {
      const worker = new UrlhausIngestionWorker(storage, "worker-1");
      const result = await worker.execute(sampleCsv);

      expect(result.status).toBe("promoted");
      expect(result.records_processed).toBe(3);
      expect(result.malformed_lines).toBe(0);
      expect(result.active_snapshot_id).toBe(result.snapshot_id);

      // Verify FeedSource active pointer in feed_registry
      const source = await storage.getFeedSource(URLHAUS_FEED_ID);
      expect(source?.active_snapshot_id).toBe(result.snapshot_id);
      expect(source?.health_status).toBe("healthy");

      // Verify ThreatIndicators are materialized and stamped with snapshot_id
      const indicators = await storage.getActiveIndicators(URLHAUS_FEED_ID, result.snapshot_id);
      expect(indicators).toHaveLength(3);
      expect(indicators[0].feed_id).toBe("urlhaus");
      expect(indicators[0].category).toBe("malware"); // Strict scope invariant
      expect(indicators[0].primary_family).toBe("abusech");
    });

    it("enforces batch ceiling and updates checkpoints", async () => {
      // Generate 250 records (more than BATCH_SIZE 200)
      const lines = ["# id,dateadded,url,url_status,last_online,threat,tags,urlhaus_link,reporter"];
      for (let i = 1; i <= 250; i++) {
        lines.push(
          `"${i}","2026-11-14","https://example.com/payload_${i}.exe","online","2026-11-14","malware_download","exe","https://urlhaus.abuse.ch/url/${i}/","rep"`
        );
      }
      const largeCsv = lines.join("\n");

      const worker = new UrlhausIngestionWorker(storage, "worker-large");
      const result = await worker.execute(largeCsv);

      expect(result.status).toBe("promoted");
      expect(result.records_processed).toBe(250);

      const checkpoint = await storage.getCheckpoint(URLHAUS_FEED_ID);
      expect(checkpoint?.records_processed).toBe(250);
      expect(checkpoint?.last_processed_line).toBe(lines.length);
    });

    it("resumes from checkpoint if an ingestion run is resumed against the same snapshot", async () => {
      const worker = new UrlhausIngestionWorker(storage, "worker-resume");

      // First run processes sampleCsv completely
      const res1 = await worker.execute(sampleCsv);
      expect(res1.status).toBe("promoted");

      // Second run with identical payload detects existing checkpoint
      const res2 = await worker.execute(sampleCsv);
      expect(res2.status).toBe("promoted");
      expect(res2.snapshot_id).toBe(res1.snapshot_id);
    });

    it("aborts transaction if a competing worker steals the lease (fencing generation mismatch)", async () => {
      const workerA = new UrlhausIngestionWorker(storage, "worker-A");
      // Worker A acquires lock (generation 1)
      const lockA = await storage.acquireLock(URLHAUS_FEED_ID, "worker-A", 60000);
      expect(lockA.lock_generation).toBe(1);

      // Worker B steals/acquires lock (increments generation to 2) with forceTakeover=true
      const lockB = await storage.acquireLock(URLHAUS_FEED_ID, "worker-B", 60000, true);
      expect(lockB.lock_generation).toBe(2);

      // Now worker A attempts to commit with stale generation 1 -> must be rejected
      const batchCheckpoint = {
        feed_id: URLHAUS_FEED_ID,
        snapshot_id: "snap-stale".repeat(4),
        lock_generation: 1, // Stale!
        last_processed_line: 10,
        records_processed: 10,
        updated_at: new Date().toISOString(),
      };

      await expect(
        storage.stageRecordsBatch(URLHAUS_FEED_ID, "snap-stale".repeat(4), 1, [], batchCheckpoint)
      ).rejects.toThrow(/Stale fencing token: worker generation 1 !== current active generation 2/);
    });

    it("rejects snapshot and preserves previous active snapshot if malformed rate exceeds 5%", async () => {
      // 1. Establish an initial valid active snapshot
      const worker = new UrlhausIngestionWorker(storage, "worker-initial");
      const initialRes = await worker.execute(sampleCsv);
      expect(initialRes.status).toBe("promoted");
      const initialActiveId = initialRes.snapshot_id;

      // 2. Feed with > 50% corrupt lines (10 valid, 20 malformed)
      const corruptLines = ["# Header"];
      for (let i = 1; i <= 10; i++) {
        corruptLines.push(`"${i}","2026-11-14","https://example.com/ok_${i}.exe","online","2026-11-14","malware","tags","link","rep"`);
      }
      for (let i = 1; i <= 20; i++) {
        corruptLines.push(`"corrupt_line_${i}",bad_content_without_enough_fields`);
      }
      const corruptCsv = corruptLines.join("\n");

      // 3. Ingest corrupt payload
      const workerCorrupt = new UrlhausIngestionWorker(storage, "worker-corrupt");
      const corruptRes = await workerCorrupt.execute(corruptCsv);

      expect(corruptRes.status).toBe("failed");
      expect(corruptRes.error).toContain("Malformed record rate exceeded 5%");

      // Crucial Safety Invariant: Previous active snapshot remains completely untouched!
      const source = await storage.getFeedSource(URLHAUS_FEED_ID);
      expect(source?.active_snapshot_id).toBe(initialActiveId);
    });
  });
});
