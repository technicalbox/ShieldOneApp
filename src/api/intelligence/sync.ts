/**
 * Threat Intelligence Feed Synchronization API Endpoint.
 *
 * POST /api/intelligence/sync
 *
 * Allows serverless cron jobs (e.g. Vercel Cron or Google Cloud Scheduler)
 * and authorized administrators to trigger feed synchronization.
 * Protected by CRON_SECRET or ADMIN_API_KEY.
 */

import { sharedFeedStorage, initializeFeedRegistry } from "../../server/intelligence/feed-service";
import { FeedOrchestrator } from "../../server/intelligence/sync-scheduler";

export default async function POST(request: Request): Promise<Response> {
  const authHeader = request.headers.get("Authorization");
  const cronSecret = process.env.CRON_SECRET || process.env.FEED_SYNC_SECRET;

  // Protect endpoint: require bearer token if secret configured
  if (cronSecret) {
    if (!authHeader || authHeader !== `Bearer ${cronSecret}`) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      });
    }
  }

  try {
    await initializeFeedRegistry(sharedFeedStorage);
    const orchestrator = new FeedOrchestrator(sharedFeedStorage);

    const url = new URL(request.url);
    const feedId = url.searchParams.get("feed");
    const forceAll = url.searchParams.get("force") === "true";

    let results;
    if (feedId) {
      const single = await orchestrator.runFeed(feedId);
      results = [single];
    } else {
      results = await orchestrator.runAll(forceAll);
    }

    return new Response(
      JSON.stringify({
        status: "completed",
        timestamp: new Date().toISOString(),
        reports: results,
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }
    );
  } catch (err: any) {
    return new Response(
      JSON.stringify({
        status: "error",
        error: err?.message || String(err),
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
}
