import { createFileRoute, Link } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { ArrowLeft, History, RefreshCw } from "lucide-react";
import { Reveal } from "@/components/primitives/reveal";
import { Eyebrow } from "@/components/primitives/surfaces";
import { Action } from "@/components/primitives/action";
import { ShieldGlow } from "@/components/three/shield-glow";
import { PipelineView } from "@/components/scanner/pipeline-view";
import { ScannerPanel } from "@/components/scanner/scanner-panel";
import { ScanResult } from "@/components/scanner/scan-result";
import { streamScan } from "@/lib/scan/stream-client";
import type { ScanInputType, ScanReport, ScanRequest, StageTrace } from "@/lib/scan/types";

const MODES: ScanInputType[] = ["text", "url", "image", "qr"];

export const Route = createFileRoute("/_authenticated/scan")({
  validateSearch: (search: Record<string, unknown>) => ({
    mode: MODES.includes(search["mode"] as ScanInputType)
      ? (search["mode"] as ScanInputType)
      : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Scan a message — ShieldOne" },
      {
        name: "description",
        content:
          "Check a message, link, screenshot, or QR code and see exactly why ShieldOne considers it risky.",
      },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: ScanPage,
});

function ScanPage() {
  const { mode } = Route.useSearch();
  const [traces, setTraces] = useState<Record<string, StageTrace>>({});
  const [report, setReport] = useState<ScanReport | null>(null);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const lastRequestRef = useRef<ScanRequest | null>(null);

  const reset = () => {
    setTraces({});
    setReport(null);
    setError(null);
  };

  const cancelScan = () => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    setRunning(false);
  };

  const runScan = async (request: ScanRequest) => {
    reset();
    lastRequestRef.current = request;
    setRunning(true);
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      await streamScan(
        request,
        (event) => {
          if (event.type === "stage") {
            setTraces((prev) => ({ ...prev, [event.stage.id]: event.stage }));
          } else if (event.type === "report") {
            setReport(event.report);
          } else {
            setError(event.message);
          }
        },
        controller.signal,
      );
    } catch (err) {
      if (controller.signal.aborted) {
        setError("Scan was cancelled.");
      } else {
        setError(err instanceof Error ? err.message : "The scan could not be completed.");
      }
    } finally {
      setRunning(false);
      abortRef.current = null;
    }
  };

  const handleCloudAiEscalate = () => {
    if (!lastRequestRef.current) return;
    void runScan({
      ...lastRequestRef.current,
      allowCloudAiAnalysis: true,
      forceFresh: true,
    });
  };

  return (
    <main className="grain relative min-h-[100svh] overflow-hidden bg-deep">
      <ShieldGlow count={320} className="opacity-30" />

      <div className="relative z-10 mx-auto w-full max-w-[86rem] px-4 py-6 sm:px-6 sm:py-10 md:px-10 md:py-16">
        <Reveal>
          <div className="flex items-center justify-between gap-4">
            <Link
              to="/dashboard"
              className="inline-flex min-h-[44px] items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              <ArrowLeft className="size-4" aria-hidden />
              Back to dashboard
            </Link>
            {running ? (
              <button
                type="button"
                onClick={cancelScan}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-pill border border-danger/30 bg-danger/10 px-3.5 py-1.5 font-mono text-[0.625rem] uppercase tracking-wider text-danger transition-colors hover:bg-danger/20"
              >
                Cancel scan
              </button>
            ) : null}
          </div>
          <Eyebrow className="mb-2 mt-4 sm:mb-4 sm:mt-6">Scanner</Eyebrow>
          <h1 className="max-w-[22ch] font-display text-2xl sm:text-3xl md:text-5xl lg:text-6xl font-medium leading-[1.05] tracking-tight text-foreground">
            Understand it before you trust it.
          </h1>
          <p className="mt-3 sm:mt-5 max-w-[60ch] text-xs sm:text-sm md:text-base leading-relaxed text-muted-foreground">
            Paste a message, a link, a screenshot, or a QR code. ShieldOne shows every step
            of its reasoning, highlights the exact words that carry risk, and tells you
            plainly what it could not verify.
          </p>
          <Link
            to="/history"
            className="mt-4 sm:mt-6 inline-flex min-h-[44px] items-center gap-2 font-mono text-[0.625rem] uppercase tracking-[0.14em] text-signal transition-colors hover:text-signal-dim"
          >
            <History className="size-3.5" aria-hidden />
            See your scan history
          </Link>
        </Reveal>

        <div className="mt-8 sm:mt-12 grid grid-cols-1 gap-6 lg:grid-cols-5">
          <div className="flex flex-col gap-6 lg:col-span-2">
            <ScannerPanel
              running={running}
              {...(mode ? { initialMode: mode } : {})}
              onScan={(r) => void runScan(r)}
              onReset={reset}
            />
            <PipelineView traces={traces} running={running} />
          </div>

          <div className="lg:col-span-3">
            {error ? (
              <div
                role="alert"
                className="glass rounded-2xl border-danger/30 p-4 sm:p-6 md:p-8"
              >
                <div className="flex items-center justify-between">
                  <p className="label-mono text-danger">Scan Notice</p>
                  <span className="font-mono text-xs text-muted-foreground uppercase">Technical State</span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-foreground/90">{error}</p>
                {lastRequestRef.current ? (
                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <Action
                      variant="signal"
                      size="sm"
                      onClick={() => lastRequestRef.current && void runScan(lastRequestRef.current)}
                    >
                      <RefreshCw className="mr-1.5 size-3.5" aria-hidden />
                      Retry scan
                    </Action>
                    <Action variant="ghost" size="sm" onClick={reset}>
                      Dismiss notice
                    </Action>
                  </div>
                ) : null}
              </div>
            ) : null}

            {report ? (
              <ScanResult
                report={report}
                onCloudAiRecheck={handleCloudAiEscalate}
                isRechecking={running}
              />
            ) : !error ? (
              <section className="glass flex min-h-[20rem] sm:min-h-[24rem] flex-col items-center justify-center gap-4 rounded-2xl p-6 sm:p-8 text-center">
                <div className="max-w-[42ch]">
                  <p className="label-mono">Result</p>
                  <h2 className="mt-2 font-display text-xl font-medium tracking-tight text-foreground">
                    {running ? "Working through the evidence…" : "Nothing scanned yet"}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {running
                      ? "Each stage on the left completes as the real work finishes. Nothing here is a guess."
                      : "Your verdict, the evidence behind it, and the things ShieldOne could not confirm will appear here."}
                  </p>
                </div>
              </section>
            ) : null}
          </div>
        </div>
      </div>
    </main>
  );
}
