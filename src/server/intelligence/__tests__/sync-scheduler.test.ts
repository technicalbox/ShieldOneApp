import { describe, it, expect, beforeEach } from "vitest";
import { FeedSyncScheduler, FeedOrchestrator } from "../sync-scheduler";
import { InMemoryFeedStorage } from "../feed-storage";

describe("FeedSyncScheduler & FeedOrchestrator (Phase 6)", () => {
  let scheduler: FeedSyncScheduler;
  let storage: InMemoryFeedStorage;

  beforeEach(() => {
    scheduler = new FeedSyncScheduler();
    storage = new InMemoryFeedStorage();
  });

  describe("Scheduler Cadence & Backoff", () => {
    it("registers feed and detects overdue feeds", () => {
      const now = Date.now();
      scheduler.register("test_feed", 1, now - 2 * 3600 * 1000); // 2 hours ago

      const overdue = scheduler.getOverdueFeeds(now);
      expect(overdue).toContain("test_feed");
    });

    it("resets backoff on success", () => {
      const now = Date.now();
      scheduler.register("test_feed", 1, now - 3600 * 1000);
      scheduler.markFailure("test_feed", now);
      expect(scheduler.getHealthSummary()[0].consecutiveFailures).toBe(1);

      scheduler.markSuccess("test_feed", now);
      const summary = scheduler.getHealthSummary()[0];
      expect(summary.consecutiveFailures).toBe(0);
      expect(summary.backoffMultiplier).toBe(1);
    });

    it("applies exponential backoff capped at 8x on consecutive failures", () => {
      const now = Date.now();
      scheduler.register("failing_feed", 1, now);

      scheduler.markFailure("failing_feed", now);
      expect(scheduler.getHealthSummary()[0].backoffMultiplier).toBe(2);

      scheduler.markFailure("failing_feed", now);
      expect(scheduler.getHealthSummary()[0].backoffMultiplier).toBe(4);

      scheduler.markFailure("failing_feed", now);
      expect(scheduler.getHealthSummary()[0].backoffMultiplier).toBe(8);

      // Capped at 8x
      scheduler.markFailure("failing_feed", now);
      expect(scheduler.getHealthSummary()[0].backoffMultiplier).toBe(8);
    });
  });

  describe("Orchestrator Execution", () => {
    it("orchestrator skips feeds marked disabled in registry", async () => {
      await storage.saveFeedSource({
        id: "openphish",
        name: "OpenPhish",
        description: "Disabled for commercial compliance",
        category: "phishing",
        format: "text",
        url: "https://openphish.com/feed.txt",
        homepage_url: "https://openphish.com/",
        license: "Non-commercial",
        attribution: "OpenPhish",
        upstream_family: "openphish",
        update_interval_hours: 12,
        reliability_score: 0.85,
        sample_count: 100,
        is_probationary: false,
        enabled: false, // Disabled!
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

      const orchestrator = new FeedOrchestrator(storage);
      const report = await orchestrator.runFeed("openphish");

      expect(report.status).toBe("skipped");
      expect(report.error).toContain("disabled");
    });
  });
});
