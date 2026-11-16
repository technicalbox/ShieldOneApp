import { createFileRoute, Link } from "@tanstack/react-router";
import { Download, History as HIcon, Search, Trash2, X } from "lucide-react";
import { useMemo, useState } from "react";
import { Button, Card, EmptyState, PageHead, Reveal } from "@/mobile/components/kit";
import { ScanRow } from "@/mobile/components/scanlist";
import type { Risk } from "@/mobile/lib/analyzer";
import { clearAllScans, deleteScan, useStore, type ScanType } from "@/mobile/lib/store";
import { cn } from "@/mobile/lib/utils";

export const Route = createFileRoute("/_authed/history")({
  head: () => ({
    meta: [
      { title: "Scan History — ShieldOne" },
      { name: "description", content: "Review your previous security checks." },
      { property: "og:title", content: "Scan History" },
      { property: "og:description", content: "Review your previous security checks." },
    ],
  }),
  component: History,
});

const Chip = ({ on, children, onClick }: { on: boolean; children: React.ReactNode; onClick: () => void }) => (
  <button
    onClick={onClick}
    aria-pressed={on}
    className={cn(
      "press h-9 shrink-0 rounded-full px-3.5 text-xs font-semibold transition-colors",
      on ? "bg-ink text-ink-foreground shadow-sm" : "glass text-foreground hover:bg-secondary"
    )}
  >
    {children}
  </button>
);

function History() {
  const scans = useStore((s) => s.scans);
  const [q, setQ] = useState("");
  const [type, setType] = useState<ScanType | "all">("all");
  const [risk, setRisk] = useState<Risk | "all">("all");
  const [newest, setNewest] = useState(true);
  const [selectedScanId, setSelectedScanId] = useState<string | null>(null);

  const list = useMemo(() => {
    const filtered = scans.filter((s) => {
      const matchType = type === "all" || s.type === type;
      const matchRisk = risk === "all" || s.result.risk === risk;
      const query = q.toLowerCase();
      const matchQuery =
        !q ||
        s.input.toLowerCase().includes(query) ||
        s.result.verdict.toLowerCase().includes(query) ||
        (s.result.category || "").toLowerCase().includes(query) ||
        s.result.indicators.some((i) => i.label.toLowerCase().includes(query));
      return matchType && matchRisk && matchQuery;
    });

    return newest
      ? filtered.sort((a, b) => b.createdAt - a.createdAt)
      : filtered.sort((a, b) => a.createdAt - b.createdAt);
  }, [scans, q, type, risk, newest]);

  function exportHistory() {
    // Privacy-Preserving Export: Sanitizes private messages and creates downloadable JSON
    const exportData = scans.map((s) => ({
      id: s.id,
      timestamp: new Date(s.createdAt).toISOString(),
      type: s.type,
      riskBand: s.result.risk,
      threatScore: s.result.score,
      confidence: s.result.confidence,
      category: s.result.category,
      verdict: s.result.verdict,
      indicatorsFound: s.result.indicators.map((i) => i.label),
      // Privacy safeguard: only export domain/URL or sanitized length
      inputSample: s.type === "link" ? s.input : `[Private content: ${s.input.length} chars]`,
    }));

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `shieldone-scans-${new Date().toISOString().split("T")[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (!scans.length) {
    return (
      <div className="pt-safe">
        <PageHead title="Scan History" desc="Review your previous security checks." />
        <EmptyState
          icon={<HIcon className="size-7" />}
          title="No scan history yet."
          body="Your completed scans will appear here."
          action={
            <Link
              to="/scan"
              className="press inline-flex h-11 items-center rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground"
            >
              Start Scanning
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="pt-safe">
      <div className="flex items-start justify-between">
        <PageHead title="Scan History" desc="Review your previous security checks." />
      </div>

      {/* Action Bar: Export & Clear */}
      <div className="mb-3 flex items-center justify-between gap-2">
        <p className="text-xs font-semibold text-muted-foreground">{list.length} scan{list.length === 1 ? "" : "s"}</p>
        <div className="flex items-center gap-2">
          <button
            onClick={exportHistory}
            className="press inline-flex items-center gap-1.5 rounded-full glass px-3 py-1.5 text-xs font-medium text-foreground hover:bg-secondary"
            title="Export sanitized scan records"
          >
            <Download className="size-3.5" />
            Export
          </button>
          <button
            onClick={() => {
              if (window.confirm("Are you sure you want to clear your local scan history? This cannot be undone.")) {
                clearAllScans();
              }
            }}
            className="press inline-flex items-center gap-1.5 rounded-full glass px-3 py-1.5 text-xs font-medium text-danger hover:bg-danger/10"
          >
            <Trash2 className="size-3.5" />
            Clear All
          </button>
        </div>
      </div>

      {/* Search Input */}
      <div className="flex h-12 items-center gap-2 rounded-2xl bg-card px-4 shadow-card focus-within:ring-4 focus-within:ring-primary/15">
        <Search className="size-4 text-muted-foreground" />
        <label htmlFor="hs" className="sr-only">
          Search history
        </label>
        <input
          id="hs"
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search by keywords, verdict, or links..."
          className="h-full min-w-0 flex-1 bg-transparent outline-none text-sm placeholder:text-muted-foreground"
        />
        {q && (
          <button onClick={() => setQ("")} className="press p-1 text-muted-foreground hover:text-foreground">
            <X className="size-3.5" />
          </button>
        )}
      </div>

      {/* Type Filters */}
      <div className="-mx-5 mt-3 flex gap-1.5 overflow-x-auto px-5 pb-1 [scrollbar-width:none]">
        {(["all", "message", "link", "screenshot", "qr"] as const).map((t) => (
          <Chip key={t} on={type === t} onClick={() => setType(t)}>
            {t === "all" ? "All Types" : t === "qr" ? "QR Codes" : t[0].toUpperCase() + t.slice(1)}
          </Chip>
        ))}
      </div>

      {/* Risk Band Filters */}
      <div className="-mx-5 mt-2 flex gap-1.5 overflow-x-auto px-5 pb-1 [scrollbar-width:none]">
        {(
          [
            ["all", "All Risk Levels"],
            ["critical", "Critical (80-100)"],
            ["high", "High (60-79)"],
            ["suspicious", "Suspicious (40-59)"],
            ["caution", "Caution (20-39)"],
            ["safe", "Safe (0-19)"],
            ["unknown", "Unknown"],
          ] as const
        ).map(([v, l]) => (
          <Chip key={v} on={risk === v} onClick={() => setRisk(v)}>
            {l}
          </Chip>
        ))}
        <Chip on={false} onClick={() => setNewest(!newest)}>
          {newest ? "↓ Newest" : "↑ Oldest"}
        </Chip>
      </div>

      {/* Scan List */}
      <Reveal className="mt-4">
        {list.length ? (
          <Card className="divide-y divide-border/40 p-1">
            {list.map((s) => (
              <ScanRow key={s.id} s={s} onDelete={() => deleteScan(s.id)} />
            ))}
          </Card>
        ) : (
          <p className="py-10 text-center text-sm text-muted-foreground">
            No scans match your search or filters.
          </p>
        )}
      </Reveal>
    </div>
  );
}
