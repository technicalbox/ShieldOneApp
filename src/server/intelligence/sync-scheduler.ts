/**
 * ShieldOne Threat Feed Synchronization Scheduler & Orchestrator (Phase 6)
 *
 * Implements:
 * 1. Feed sync job registry with interval cadence
 * 2. Exponential backoff for failing feeds (2^n capped at 8x)
 * 3. Overdue feed detection based on last_success_at & interval
 * 4. Multi-provider execution orchestration with ETag/Last-Modified tracking
 * 5. Complete credential isolation (backend-only environment variables)
 */

import type { IFeedStorage } from "./feed-storage";
import { UrlhausIngestionWorker, URLHAUS_FEED_ID } from "./urlhaus-worker";
import { ThreatFoxIngestionWorker, THREATFOX_FEED_ID } from "./threatfox-worker";
import { PhishTankIngestionWorker, PHISHTANK_FEED_ID } from "./phishtank-worker";
import { OpenPhishIngestionWorker, OPENPHISH_FEED_ID } from "./openphish-worker";
import { MalwareBazaarIngestionWorker, MALWAREBAZAAR_FEED_ID } from "./malwarebazaar-worker";
import { FeodoTrackerIngestionWorker, FEODOTRACKER_FEED_ID } from "./feodotracker-worker";
import { SslblIngestionWorker, SSLBL_FEED_ID } from "./sslbl-worker";
import { MispFeedAdapter, MISP_CIRCL_FEED_ID, MISP_BOTVRIJ_FEED_ID } from "./misp-feed-adapter";

export interface SyncJob {
  feedId: string;
  intervalHours: number;
  lastRunAt: number | null; // epoch ms
  nextRunAt: number; // epoch ms
  consecutiveFailures: number;
  backoffMultiplier: number; // 2^failures capped at 8
}

export class FeedSyncScheduler {
  private jobs = new Map<string, SyncJob>();

  /**
   * Registers a threat feed with its scheduled interval.
   */
  register(feedId: string, intervalHours: number, initialLastRun?: number): void {
    const now = Date.now();
    const lastRun = initialLastRun ?? null;
    const intervalMs = intervalHours * 3600 * 1000;
    const nextRun = lastRun ? lastRun + intervalMs : now;

    this.jobs.set(feedId, {
      feedId,
      intervalHours,
      lastRunAt: lastRun,
      nextRunAt: nextRun,
      consecutiveFailures: 0,
      backoffMultiplier: 1,
    });
  }

  /**
   * Returns IDs of feeds that are overdue for synchronization.
   */
  getOverdueFeeds(nowMs: number = Date.now()): string[] {
    const overdue: string[] = [];
    for (const [id, job] of this.jobs.entries()) {
      if (job.nextRunAt <= nowMs) {
        overdue.push(id);
      }
    }
    return overdue;
  }

  /**
   * Records a successful synchronization run and resets backoff.
   */
  markSuccess(feedId: string, nowMs: number = Date.now()): void {
    const job = this.jobs.get(feedId);
    if (!job) return;

    job.lastRunAt = nowMs;
    job.consecutiveFailures = 0;
    job.backoffMultiplier = 1;
    job.nextRunAt = nowMs + job.intervalHours * 3600 * 1000;
  }

  /**
   * Records a sync failure and applies exponential backoff:
   * backoffMultiplier = min(8, 2^consecutiveFailures)
   */
  markFailure(feedId: string, nowMs: number = Date.now()): void {
    const job = this.jobs.get(feedId);
    if (!job) return;

    job.consecutiveFailures += 1;
    // Exponential backoff capped at 8x multiplier
    job.backoffMultiplier = Math.min(8, Math.pow(2, job.consecutiveFailures));
    const delayMs = job.backoffMultiplier * job.intervalHours * 3600 * 1000;
    job.nextRunAt = nowMs + delayMs;
  }

  /**
   * Returns next scheduled run timestamp in epoch ms.
   */
  getNextRunMs(feedId: string): number | null {
    return this.jobs.get(feedId)?.nextRunAt ?? null;
  }

  /**
   * Returns health and schedule summary for all registered feeds.
   */
  getHealthSummary(): Array<{
    feedId: string;
    intervalHours: number;
    consecutiveFailures: number;
    backoffMultiplier: number;
    nextRunAt: string;
    lastRunAt: string | null;
  }> {
    return Array.from(this.jobs.values()).map((job) => ({
      feedId: job.feedId,
      intervalHours: job.intervalHours,
      consecutiveFailures: job.consecutiveFailures,
      backoffMultiplier: job.backoffMultiplier,
      nextRunAt: new Date(job.nextRunAt).toISOString(),
      lastRunAt: job.lastRunAt ? new Date(job.lastRunAt).toISOString() : null,
    }));
  }
}

export interface FeedRunReport {
  feedId: string;
  status: "promoted" | "failed" | "skipped";
  recordsProcessed: number;
  durationMs: number;
  error?: string;
  timestamp: string;
}

export interface FeedStatusReport {
  totalFeeds: number;
  healthyFeeds: number;
  failingFeeds: number;
  disabledFeeds: number;
  lastRunAt: string | null;
  nextRunAt: string | null;
  reports: FeedRunReport[];
}

export class FeedOrchestrator {
  private scheduler = new FeedSyncScheduler();

  constructor(private storage: IFeedStorage) {
    this.initDefaultSchedules();
  }

  private initDefaultSchedules() {
    this.scheduler.register(URLHAUS_FEED_ID, 1);
    this.scheduler.register(THREATFOX_FEED_ID, 1);
    this.scheduler.register(PHISHTANK_FEED_ID, 24);
    this.scheduler.register(OPENPHISH_FEED_ID, 12);
    this.scheduler.register(MALWAREBAZAAR_FEED_ID, 1);
    this.scheduler.register(FEODOTRACKER_FEED_ID, 1);
    this.scheduler.register(SSLBL_FEED_ID, 24);
    this.scheduler.register(MISP_CIRCL_FEED_ID, 24);
    this.scheduler.register(MISP_BOTVRIJ_FEED_ID, 24);
  }

  getScheduler(): FeedSyncScheduler {
    return this.scheduler;
  }

  /**
   * Executes ingestion for a single provider.
   */
  async runFeed(feedId: string, customPayload?: Buffer | string): Promise<FeedRunReport> {
    const start = Date.now();
    const source = await this.storage.getFeedSource(feedId);

    if (source && !source.enabled) {
      return {
        feedId,
        status: "skipped",
        recordsProcessed: 0,
        durationMs: 0,
        error: "Feed disabled in registry (licensing or administrator setting)",
        timestamp: new Date().toISOString(),
      };
    }

    try {
      let result: { status: "promoted" | "failed"; records_processed: number; error?: string };

      switch (feedId) {
        case URLHAUS_FEED_ID:
          result = await new UrlhausIngestionWorker(this.storage).execute(customPayload);
          break;
        case THREATFOX_FEED_ID:
          result = await new ThreatFoxIngestionWorker(this.storage).execute(customPayload);
          break;
        case PHISHTANK_FEED_ID:
          result = await new PhishTankIngestionWorker(this.storage).execute(customPayload);
          break;
        case OPENPHISH_FEED_ID:
          result = await new OpenPhishIngestionWorker(this.storage).execute(customPayload);
          break;
        case MALWAREBAZAAR_FEED_ID:
          result = await new MalwareBazaarIngestionWorker(this.storage).execute(customPayload);
          break;
        case FEODOTRACKER_FEED_ID:
          result = await new FeodoTrackerIngestionWorker(this.storage).execute(customPayload);
          break;
        case SSLBL_FEED_ID:
          result = await new SslblIngestionWorker(this.storage).execute(customPayload);
          break;
        case MISP_CIRCL_FEED_ID:
          result = await new MispFeedAdapter(this.storage, "misp_circl").execute(customPayload);
          break;
        case MISP_BOTVRIJ_FEED_ID:
          result = await new MispFeedAdapter(this.storage, "misp_botvrij").execute(customPayload);
          break;
        default:
          throw new Error(`Unknown threat feed ID '${feedId}'`);
      }

      const durationMs = Date.now() - start;

      if (result.status === "promoted") {
        this.scheduler.markSuccess(feedId);
        return {
          feedId,
          status: "promoted",
          recordsProcessed: result.records_processed,
          durationMs,
          timestamp: new Date().toISOString(),
        };
      } else {
        this.scheduler.markFailure(feedId);
        return {
          feedId,
          status: "failed",
          recordsProcessed: result.records_processed,
          durationMs,
          error: result.error || "Ingestion validation gate failed",
          timestamp: new Date().toISOString(),
        };
      }
    } catch (err: any) {
      this.scheduler.markFailure(feedId);
      return {
        feedId,
        status: "failed",
        recordsProcessed: 0,
        durationMs: Date.now() - start,
        error: err?.message || String(err),
        timestamp: new Date().toISOString(),
      };
    }
  }

  /**
   * Synchronizes all overdue feeds (or all feeds when forceAll is true).
   */
  async runAll(forceAll: boolean = false): Promise<FeedRunReport[]> {
    const feedsToRun = forceAll
      ? [
          URLHAUS_FEED_ID,
          THREATFOX_FEED_ID,
          PHISHTANK_FEED_ID,
          OPENPHISH_FEED_ID,
          MALWAREBAZAAR_FEED_ID,
          FEODOTRACKER_FEED_ID,
          SSLBL_FEED_ID,
          MISP_CIRCL_FEED_ID,
          MISP_BOTVRIJ_FEED_ID,
        ]
      : this.scheduler.getOverdueFeeds();

    const reports: FeedRunReport[] = [];
    for (const feedId of feedsToRun) {
      const report = await this.runFeed(feedId);
      reports.push(report);
    }
    return reports;
  }
}
