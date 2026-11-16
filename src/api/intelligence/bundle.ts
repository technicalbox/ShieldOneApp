import {
  sharedFeedStorage,
  sharedBundleCompiler,
  initializeFeedRegistry,
} from "../../server/intelligence/feed-service";

/**
 * Threat Intelligence Bundle Distribution API Endpoint.
 *
 * GET /api/intelligence/bundle
 *
 * Features (Architecture 8.2):
 * 1. Monotonic sequence verification and anti-rollback protection.
 * 2. HTTP 304 Not Modified support via If-None-Match ETag check.
 * 3. Version negotiation: serves delta bundle if sequence diff is exactly 1 and client supports delta.
 * 4. Fallback matrix: serves full snapshot if sequence gap > 1 or client lacks existing sequence.
 * 5. Full cryptographic provenance (Ed25519 signature + SHA-256 payload hash).
 */
export async function handleBundleRequest(request: Request): Promise<Response> {
  if (request.method !== "GET" && request.method !== "HEAD") {
    return new Response(JSON.stringify({ error: "Method not allowed. Use GET." }), {
      status: 405,
      headers: { "Content-Type": "application/json", Allow: "GET, HEAD" },
    });
  }

  await initializeFeedRegistry();

  const url = new URL(request.url);
  const modeParam = url.searchParams.get("mode")?.toLowerCase(); // "full" | "delta" | "auto"
  const baseSeqParam = url.searchParams.get("base_sequence");

  // Read client negotiation headers
  const ifNoneMatch = request.headers.get("if-none-match");
  const clientSeqHeader = request.headers.get("x-shieldone-sequence");
  const clientManifestVersionHeader = request.headers.get("x-shieldone-manifest-version");

  const clientSequence = clientSeqHeader ? parseInt(clientSeqHeader, 10) : undefined;
  const clientManifestVersion = clientManifestVersionHeader
    ? parseInt(clientManifestVersionHeader, 10)
    : 1;

  const isExplicitFull = modeParam === "full";
  const clientSupportsDelta = !isExplicitFull && (modeParam === "delta" || modeParam === "auto" || modeParam === undefined);

  // Evaluate request against server bundle state
  const evaluation = await sharedBundleCompiler.evaluateClientRequest({
    clientSequence: isNaN(clientSequence as number) ? undefined : clientSequence,
    clientManifestVersion: isNaN(clientManifestVersion) ? 1 : clientManifestVersion,
    clientSupportsDelta,
    ifNoneMatch: ifNoneMatch || undefined,
  });

  // 1. HTTP 304 Not Modified
  if (evaluation.action === "not_modified") {
    const latestHistory = await sharedFeedStorage.getLatestBundleHistory();
    return new Response(null, {
      status: 304,
      headers: {
        ETag: `"${latestHistory?.sha256 || ""}"`,
        "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
        "x-shieldone-sequence": String(latestHistory?.sequence || 0),
        "x-shieldone-action": "not_modified",
      },
    });
  }

  // 2. Serve Delta Bundle
  if (evaluation.action === "serve_delta" && clientSequence) {
    try {
      const deltaResult = await sharedBundleCompiler.compileDeltaBundle(clientSequence);
      return new Response(
        JSON.stringify({
          manifest: deltaResult.manifest,
          payload: deltaResult.payloadData,
        }),
        {
          status: 200,
          headers: {
            "Content-Type": "application/json",
            ETag: `"${deltaResult.manifest.payload.sha256}"`,
            "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
            "x-shieldone-sequence": String(deltaResult.manifest.sequence),
            "x-shieldone-bundle-type": "delta",
            "x-shieldone-base-sequence": String(clientSequence),
          },
        }
      );
    } catch {
      // If delta compilation fails, fall through to full snapshot fallback
    }
  }

  // 3. Serve Full Snapshot (Initial install, sequence gap > 1, or forced full mode)
  try {
    const fullResult = await sharedBundleCompiler.compileFullBundle();
    return new Response(
      JSON.stringify({
        manifest: fullResult.manifest,
        payload: fullResult.payloadData,
      }),
      {
        status: 200,
        headers: {
          "Content-Type": "application/json",
          ETag: `"${fullResult.manifest.payload.sha256}"`,
          "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
          "x-shieldone-sequence": String(fullResult.manifest.sequence),
          "x-shieldone-bundle-type": "full",
          "x-shieldone-fallback-reason": evaluation.reason,
        },
      }
    );
  } catch (err: any) {
    return new Response(
      JSON.stringify({
        error: "Bundle distribution temporarily unavailable: signing keys not configured on server.",
        details: err?.message || String(err),
      }),
      {
        status: 503,
        headers: { "Content-Type": "application/json", "Retry-After": "3600" },
      }
    );
  }
}

export default async function GET(request: Request): Promise<Response> {
  return handleBundleRequest(request);
}
