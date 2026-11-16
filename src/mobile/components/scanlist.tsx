import { Link } from "@tanstack/react-router";
import { ChevronRight, Image, Link2, MessageSquareText, QrCode, Trash2 } from "lucide-react";
import { StatusBadge } from "./kit";
import type { Scan, ScanType } from "@/mobile/lib/store";

export const SCAN_META: Record<ScanType, { label: string; icon: typeof Link2 }> = {
  message: { label: "Message", icon: MessageSquareText },
  link: { label: "Link", icon: Link2 },
  screenshot: { label: "Screenshot", icon: Image },
  qr: { label: "QR / Payment", icon: QrCode },
};

export const fmtTime = (n: number) =>
  new Date(n).toLocaleString(undefined, {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });

export function ScanRow({ s, onDelete }: { s: Scan; onDelete?: () => void }) {
  const m = SCAN_META[s.type] || SCAN_META.message;
  const I = m.icon;

  return (
    <div className="flex items-center justify-between gap-1 rounded-2xl p-1.5 hover:bg-secondary/60">
      <Link
        to="/result/$id"
        params={{ id: s.id }}
        className="press flex min-w-0 flex-1 items-center gap-3 p-1.5"
      >
        <div className="grid size-11 shrink-0 place-items-center rounded-2xl bg-secondary">
          <I className="size-5" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <p className="truncate font-semibold">{m.label}</p>
            {s.result.score !== null && (
              <span className="text-xs font-mono font-bold text-muted-foreground">
                ({s.result.score}/100)
              </span>
            )}
          </div>
          <p className="truncate text-sm text-muted-foreground">{s.input}</p>
          <p className="text-xs text-muted-foreground">{fmtTime(s.createdAt)}</p>
        </div>
        <StatusBadge risk={s.result.risk} />
      </Link>
      {onDelete ? (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
          className="press p-2.5 text-muted-foreground hover:text-danger rounded-full hover:bg-danger/10 shrink-0"
          title="Delete scan"
          aria-label="Delete scan"
        >
          <Trash2 className="size-4" />
        </button>
      ) : (
        <ChevronRight className="size-4 shrink-0 text-muted-foreground mr-1" />
      )}
    </div>
  );
}
