import { createFileRoute, Link } from "@tanstack/react-router";
import { Share2 } from "lucide-react";
import { useState } from "react";
import { EmptyState, ResultView, TopBar } from "@/mobile/components/kit";
import { fmtTime, SCAN_META } from "@/mobile/components/scanlist";
import { updateScanResult, useStore } from "@/mobile/lib/store";
import { runRealMobileScan } from "@/mobile/lib/scan-bridge";

export const Route = createFileRoute("/_authed/result/$id")({
  head: () => ({ meta: [{ title: "Scan Result — ShieldOne" }, { name: "description", content: "The result of your ShieldOne check." }, { property: "og:title", content: "Scan Result — ShieldOne" }, { property: "og:description", content: "See the risk and what to do next." }] }),
  component: Result,
});

const AGAIN = { message: ["/scan/message", "Scan Another Message"], link: ["/scan/link", "Check Another Link"], screenshot: ["/scan/screenshot", "Scan Another Screenshot"], qr: ["/scan/qr", "Check Another QR"] } as const;

function Result() {
  const { id } = Route.useParams();
  const scan = useStore((s) => s.scans.find((x) => x.id === id));
  const [retrying, setRetrying] = useState(false);

  if (!scan) return <div><TopBar title="Result" /><EmptyState icon={<Share2 />} title="Result not found" body="This scan may have been removed." action={<Link to="/history" className="font-semibold text-primary">Open history</Link>} /></div>;
  const [to, label] = AGAIN[scan.type];
  const canShare = typeof navigator !== "undefined" && !!navigator.share;
  const share = () => navigator.share({ title: "ShieldOne result", text: `ShieldOne check: ${scan.result.verdict}. ${scan.result.action}` }).catch(() => {});

  const handleRetryCloud = async () => {
    if (retrying || !scan) return;
    setRetrying(true);
    try {
      const refreshed = await runRealMobileScan({
        type: scan.type,
        input: scan.input,
        allowCloudAiAnalysis: true,
      });
      updateScanResult(scan.id, refreshed.result);
    } catch (err) {
      console.warn("Retry cloud scan failed:", err);
    } finally {
      setRetrying(false);
    }
  };

  return (
    <div>
      <TopBar title={`${SCAN_META[scan.type].label} result`} right={canShare ? <button onClick={share} aria-label="Share result" className="press grid size-11 place-items-center rounded-full glass "><Share2 className="size-4" /></button> : undefined} />
      <p className="mb-3 text-center text-xs text-muted-foreground">{fmtTime(scan.createdAt)}</p>
      <ResultView
        a={scan.result}
        input={scan.input}
        onRetryCloud={scan.result.canRetryCloud ? handleRetryCloud : undefined}
        isRetrying={retrying}
      />
      <div className="mt-6 grid gap-3">
        <Link to={to} className="press flex h-14 items-center justify-center rounded-full bg-primary font-semibold text-primary-foreground shadow-float">{label}</Link>
        <Link to="/home" className="press flex h-14 items-center justify-center rounded-full bg-card font-semibold shadow-card">Back to Home</Link>
        {scan.result.risk !== "safe" && <Link to="/report" className="flex h-12 items-center justify-center text-sm font-semibold text-primary">Report this scam</Link>}
      </div>
    </div>
  );
}
