import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, RefreshCw } from "lucide-react";
import { Reveal } from "@/components/primitives/reveal";
import { Eyebrow } from "@/components/primitives/surfaces";
import { ScanResult } from "@/components/scanner/scan-result";
import { Action } from "@/components/primitives/action";
import { doc, getDoc, collection, getDocs } from "firebase/firestore";
import { db, auth } from "@/lib/firebase/client";
import {
  type EvidenceItem,
  type EvidenceKind,
  type ScanInputType,
  type ScanReport,
  type ReasoningStep,
  type Severity,
  type StageTrace,
  type Verdict,
} from "@/lib/scan/types";

export const Route = createFileRoute("/_authenticated/scan_/$scanId")({
  head: () => ({
    meta: [
      { title: "Scan result — ShieldOne" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: ScanDetailPage,
});

async function fetchScan(scanId: string): Promise<ScanReport> {
  const userId = auth.currentUser?.uid;
  if (!userId) throw new Error("Not authenticated.");

  const scanRef = doc(db, `users/${userId}/scans`, scanId);
  const scanSnap = await getDoc(scanRef);
  if (!scanSnap.exists()) throw new Error("That scan could not be found.");
  const scan = scanSnap.data() as any;

  const findingsRef = collection(db, `users/${userId}/scans/${scanId}/findings`);
  const findingsSnap = await getDocs(findingsRef);
  const findings = findingsSnap.docs.map((d) => d.data());

  const evidence: EvidenceItem[] = (findings ?? []).map((finding) => ({
    quote: finding.evidence_span ?? "",
    tactic: finding.label ?? finding.finding_type,
    explanation: finding.explanation ?? "",
    severity: finding.severity as Severity,
    kind: (["confirmed", "suspicious", "missing"].includes(finding.finding_type)
      ? finding.finding_type
      : "suspicious") as EvidenceKind,
  }));

  return {
    id: scan.id,
    inputType: scan.input_type as ScanInputType,
    inputText: scan.input_preview ?? "",
    url: null,
    verdict: scan.verdict as Verdict,
    verdictLabel: verdictLabel(scan.verdict as Verdict),
    confidence: Number(scan.confidence),
    summary: scan.summary ?? "",
    evidence,
    reasoning: (scan.reasoning as unknown as ReasoningStep[]) ?? [],
    recommendation: scan.recommendation ?? [],
    limitations: scan.limitations ?? [],
    stages: (scan.stages as unknown as StageTrace[]) ?? [],
    model: scan.model ?? "",
    createdAt: scan.created_at,
  };
}

function verdictLabel(verdict: Verdict): string {
  if (verdict === "fraud") return "Likely scam";
  if (verdict === "suspicious") return "Suspicious";
  if (verdict === "safe") return "No fraud signals found";
  return "Not enough information";
}

function ScanDetailPage() {
  const { scanId } = Route.useParams();
  const { data, isPending, error, refetch } = useQuery({
    queryKey: ["scan", scanId],
    queryFn: () => fetchScan(scanId),
  });

  return (
    <main className="grain relative min-h-[100svh] bg-deep">
      <div className="relative z-10 mx-auto w-full max-w-[64rem] px-4 py-6 sm:px-6 sm:py-10 md:px-10 md:py-16">
        <Reveal>
          <Link
            to="/history"
            className="inline-flex min-h-[44px] items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-4" aria-hidden />
            Back to scan history
          </Link>
          <Eyebrow className="mb-4 mt-4 sm:mb-6 sm:mt-6">Saved scan</Eyebrow>
        </Reveal>

        {isPending ? (
          <div className="glass rounded-2xl p-8 text-sm text-muted-foreground">
            Loading this scan…
          </div>
        ) : error ? (
          <div role="alert" className="glass rounded-2xl p-8">
            <p className="label-mono text-danger">Scan Unavailable</p>
            <p className="mt-2 text-sm text-foreground/90">
              {error instanceof Error ? error.message : "That scan could not be loaded."}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <Action variant="signal" size="sm" onClick={() => refetch()}>
                <RefreshCw className="mr-1.5 size-3.5" aria-hidden />
                Retry loading scan
              </Action>
              <Action variant="ghost" size="sm" asChild>
                <Link to="/scan" search={{ mode: undefined }}>
                  Start new scan
                </Link>
              </Action>
            </div>
          </div>
        ) : data ? (
          <>
            <ScanResult report={data} />
            <Reveal delay={0.1}>
              <div className="glass mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl p-6">
                <p className="max-w-[42ch] text-sm leading-relaxed text-muted-foreground">
                  Got something else you are unsure about? Run another scan, or head back to
                  your dashboard for an overview.
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <Action variant="signal" size="md" asChild>
                    <Link to="/scan" search={{ mode: undefined }}>
                      Scan something else
                    </Link>
                  </Action>
                  <Action variant="ghost" size="md" asChild>
                    <Link to="/dashboard">Dashboard</Link>
                  </Action>
                </div>
              </div>
            </Reveal>
          </>
        ) : null}
      </div>
    </main>
  );
}
