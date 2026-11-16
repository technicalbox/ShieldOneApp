import { describe, it, expect, beforeEach } from "vitest";
import {
  parseSslblCertCsvLine,
  parseSslblJa3CsvLine,
  parseSslblPayload,
  SslblIngestionWorker,
  SSLBL_FEED_ID,
} from "../sslbl-worker";
import { InMemoryFeedStorage } from "../feed-storage";

describe("SSLBL Ingestion Worker & Parser (Safeguard 4 Separation)", () => {
  let storage: InMemoryFeedStorage;

  beforeEach(() => {
    storage = new InMemoryFeedStorage();
  });

  describe("Fingerprint Parsers", () => {
    it("parses valid SSL certificate SHA1 CSV line", () => {
      const line = "2026-11-14 15:43:07,CBE8F557E3190083E91514273C218917EC46534A,Vidar C&C";
      const parsed = parseSslblCertCsvLine(line);

      expect(parsed).not.toBeNull();
      expect(parsed?.fingerprint_type).toBe("sha1_certificate");
      expect(parsed?.fingerprint).toBe("cbe8f557e3190083e91514273c218917ec46534a");
      expect(parsed?.listing_reason).toBe("Vidar C&C");
    });

    it("parses valid JA3 TLS client CSV line", () => {
      const line = "b386946a5a44d1ddcc843bc75336dfce,2017-07-14 18:08:15,2019-07-27 20:42:54,Dridex";
      const parsed = parseSslblJa3CsvLine(line);

      expect(parsed).not.toBeNull();
      expect(parsed?.fingerprint_type).toBe("ja3_client");
      expect(parsed?.fingerprint).toBe("b386946a5a44d1ddcc843bc75336dfce");
      expect(parsed?.listing_reason).toBe("Dridex");
    });

    it("rejects invalid length or malformed fingerprints", () => {
      expect(parseSslblCertCsvLine("2026-11-14,short,Test")).toBeNull();
      expect(parseSslblJa3CsvLine("not_32_chars,date,date,Test")).toBeNull();
    });
  });

  describe("Ingestion Workflow", () => {
    const sampleCertCsv = [
      "# Listingdate,SHA1,Listingreason",
      "2026-11-14 10:00:00,cbe8f557e3190083e91514273c218917ec46534a,Vidar C&C",
      "2026-11-14 11:00:00,a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2,RedLine C&C",
    ].join("\n");

    const sampleJa3Csv = [
      "# JA3,first_seen,last_seen,Listingreason",
      "b386946a5a44d1ddcc843bc75336dfce,2017-07-14,2019-07-27,Dridex",
    ].join("\n");

    it("materializes certificate_fingerprint indicators from cert feed", async () => {
      const worker = new SslblIngestionWorker(storage);
      const result = await worker.execute(sampleCertCsv, "cert");

      expect(result.status).toBe("promoted");
      expect(result.records_processed).toBe(2);

      const activeSnapId = await storage.getActiveSnapshotId(SSLBL_FEED_ID);
      const indicators = await storage.getActiveIndicators(SSLBL_FEED_ID, activeSnapId!);

      expect(indicators.length).toBe(2);
      expect(indicators[0].indicator_type).toBe("certificate_fingerprint");
      expect(indicators[0].category).toBe("c2");
      expect(indicators[0].severity).toBe("critical");
      expect(indicators[0].confidence_score).toBe(90);
    });

    it("materializes ja3_fingerprint indicators from ja3 feed", async () => {
      const worker = new SslblIngestionWorker(storage);
      const result = await worker.execute(sampleJa3Csv, "ja3");

      expect(result.status).toBe("promoted");
      expect(result.records_processed).toBe(1);

      const activeSnapId = await storage.getActiveSnapshotId(SSLBL_FEED_ID);
      const indicators = await storage.getActiveIndicators(SSLBL_FEED_ID, activeSnapId!);

      expect(indicators.length).toBe(1);
      expect(indicators[0].indicator_type).toBe("ja3_fingerprint");
      expect(indicators[0].category).toBe("c2");
      expect(indicators[0].lookup_value).toBe("b386946a5a44d1ddcc843bc75336dfce");
    });
  });
});
