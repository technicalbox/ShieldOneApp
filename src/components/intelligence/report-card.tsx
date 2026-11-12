import { Link } from "@tanstack/react-router";
import { ThumbsUp, ThumbsDown, MessageSquare, CheckCircle2 } from "lucide-react";
import type { ThreatReport } from "@/lib/intelligence/types";

function getRelativeTime(dateString: string) {
  const date = new Date(dateString);
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
  
  if (diffInSeconds < 60) return "just now";
  
  const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  
  if (diffInSeconds < 3600) return rtf.format(-Math.floor(diffInSeconds / 60), "minute");
  if (diffInSeconds < 86400) return rtf.format(-Math.floor(diffInSeconds / 3600), "hour");
  if (diffInSeconds < 2592000) return rtf.format(-Math.floor(diffInSeconds / 86400), "day");
  if (diffInSeconds < 31536000) return rtf.format(-Math.floor(diffInSeconds / 2592000), "month");
  return rtf.format(-Math.floor(diffInSeconds / 31536000), "year");
}

export function ReportCard({ report }: { report: ThreatReport & { profiles?: { display_name: string } | null } }) {
  const timeAgo = getRelativeTime(report.created_at);
  const reporterName = report.profiles?.display_name || "Anonymous User";
  
  const hasIndicators =
    report.phone_numbers.length > 0 ||
    report.urls.length > 0 ||
    report.email_addresses.length > 0 ||
    report.bank_accounts.length > 0 ||
    report.upi_ids.length > 0;

  return (
    <Link
      to={`/intelligence/${report.id}`}
      className="group block rounded-2xl border border-hairline bg-surface/20 p-5 transition-colors hover:border-signal/30 hover:bg-surface/40"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-full bg-signal/10 px-2 py-0.5 text-xs font-medium text-signal">
              {report.scam_type.replace(/_/g, " ")}
            </span>
            {report.status === "verified" && (
              <span className="inline-flex items-center gap-1 rounded-full bg-safe/10 px-2 py-0.5 text-xs font-medium text-safe">
                <CheckCircle2 className="size-3" />
                Verified
              </span>
            )}
            <span className="text-xs text-muted-foreground">{timeAgo}</span>
          </div>
          
          <h3 className="mt-3 text-lg font-medium text-foreground group-hover:text-signal transition-colors">
            {report.title}
          </h3>
          
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
            {report.description}
          </p>
        </div>
      </div>
      
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-hairline/50 pt-4">
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <div className="flex items-center justify-center size-5 rounded-full bg-surface-raised border border-hairline text-[8px] uppercase">
              {reporterName.slice(0, 2)}
            </div>
            <span>{reporterName}</span>
          </div>
          
          {hasIndicators && (
            <div className="flex items-center gap-1.5 border-l border-hairline/50 pl-4">
              <span className="inline-block size-1.5 rounded-full bg-danger/50" />
              <span>Contains indicators</span>
            </div>
          )}
        </div>
        
        <div className="flex items-center gap-3 text-xs font-medium text-muted-foreground">
          <div className="flex items-center gap-1 hover:text-safe transition-colors">
            <ThumbsUp className="size-3.5" />
            <span>{report.upvotes}</span>
          </div>
          <div className="flex items-center gap-1 hover:text-danger transition-colors">
            <ThumbsDown className="size-3.5" />
            <span>{report.downvotes}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
