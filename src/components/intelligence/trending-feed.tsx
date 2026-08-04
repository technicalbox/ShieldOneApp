import { Link } from "@tanstack/react-router";
import type { TrendingThreat } from "@/lib/intelligence/types";

function getSeverityColor(severity: string) {
  switch (severity) {
    case "critical":
      return "text-danger bg-danger/10 border-danger/20";
    case "high":
      return "text-warning bg-warning/10 border-warning/20";
    case "medium":
      return "text-caution bg-caution/10 border-caution/20";
    case "low":
    default:
      return "text-signal bg-signal/10 border-signal/20";
  }
}

export function TrendingFeed({ items }: { items: TrendingThreat[] }) {
  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-hairline bg-surface/10 px-4 py-8 text-center text-sm text-muted-foreground">
        No active trending threats.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {items.map((item) => (
        <Link
          key={item.id}
          to={`/intelligence/search?q=${item.scam_type}`}
          className="group flex flex-col gap-2 rounded-xl border border-hairline bg-surface/20 p-4 transition-colors hover:border-signal/30 hover:bg-surface/40"
        >
          <div className="flex items-center justify-between gap-2">
            <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider ${getSeverityColor(item.severity)}`}>
              {item.severity} Risk
            </span>
            <span className="text-[10px] text-muted-foreground uppercase tracking-wider">
              {item.report_count} Reports
            </span>
          </div>
          
          <h4 className="text-sm font-medium text-foreground group-hover:text-signal transition-colors">
            {item.title}
          </h4>
          
          {item.affected_region && (
            <p className="text-xs text-muted-foreground">
              Targeting: <span className="text-foreground/80">{item.affected_region}</span>
            </p>
          )}
        </Link>
      ))}
    </div>
  );
}
