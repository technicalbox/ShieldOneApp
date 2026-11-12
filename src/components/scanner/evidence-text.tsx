import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import type { EvidenceItem, Severity } from "@/lib/scan/types";

type Segment = { text: string; item: EvidenceItem | null; index: number };

const highlightTone: Record<Severity, string> = {
  info: "bg-unknown/15 decoration-unknown/60 text-foreground",
  low: "bg-unknown/20 decoration-unknown/70 text-foreground",
  medium: "bg-caution/20 decoration-caution/70 text-foreground",
  high: "bg-danger/20 decoration-danger/70 text-foreground",
  critical: "bg-danger/30 decoration-danger text-foreground",
};

/** Builds non-overlapping highlight segments from verbatim model quotes. */
function buildSegments(text: string, evidence: EvidenceItem[]): Segment[] {
  const lower = text.toLowerCase();
  const ranges: Array<{ start: number; end: number; item: EvidenceItem }> = [];

  evidence.forEach((item) => {
    const needle = item.quote.trim().toLowerCase();
    if (!needle) return;
    let from = 0;
    for (;;) {
      const at = lower.indexOf(needle, from);
      if (at === -1) break;
      const end = at + needle.length;
      const overlaps = ranges.some((r) => at < r.end && end > r.start);
      if (!overlaps) ranges.push({ start: at, end, item });
      from = end;
      break; // first occurrence is enough
    }
  });

  ranges.sort((a, b) => a.start - b.start);

  const segments: Segment[] = [];
  let cursor = 0;
  ranges.forEach((range, i) => {
    if (range.start > cursor)
      segments.push({ text: text.slice(cursor, range.start), item: null, index: -1 });
    segments.push({ text: text.slice(range.start, range.end), item: range.item, index: i });
    cursor = range.end;
  });
  if (cursor < text.length)
    segments.push({ text: text.slice(cursor), item: null, index: -1 });

  return segments;
}

type EvidenceTextProps = {
  text: string;
  evidence: EvidenceItem[];
  activeIndex: number | null;
  onActiveChange: (index: number | null) => void;
};

/**
 * The original message with the model's evidence highlighted inline.
 * Hover and keyboard focus both reveal the tactic; the full list below the
 * message carries the same information for touch and screen readers.
 */
export function EvidenceText({
  text,
  evidence,
  activeIndex,
  onActiveChange,
}: EvidenceTextProps) {
  const segments = useMemo(() => buildSegments(text, evidence), [text, evidence]);
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <p className="whitespace-pre-wrap break-words text-[0.9375rem] leading-[1.85] text-foreground/90">
      {segments.map((segment, i) => {
        if (!segment.item) return <span key={i}>{segment.text}</span>;
        const active = activeIndex === segment.index || openIndex === segment.index;
        return (
          <button
            key={i}
            type="button"
            aria-describedby={`evidence-${segment.index}`}
            onMouseEnter={() => onActiveChange(segment.index)}
            onMouseLeave={() => onActiveChange(null)}
            onFocus={() => onActiveChange(segment.index)}
            onBlur={() => onActiveChange(null)}
            onClick={() =>
              setOpenIndex((prev) => (prev === segment.index ? null : segment.index))
            }
            className={cn(
              "relative -mx-0.5 rounded-[4px] px-0.5 text-left underline decoration-dotted decoration-2 underline-offset-[5px] transition-colors duration-200",
              highlightTone[segment.item.severity],
              active && "ring-1 ring-signal/50",
            )}
          >
            {segment.text}
            {active ? (
              <span className="pointer-events-none absolute -top-1 left-0 z-20 -translate-y-full whitespace-nowrap rounded-lg border border-hairline bg-surface-raised px-2.5 py-1 font-mono text-[0.625rem] uppercase tracking-[0.14em] text-foreground shadow-[var(--shadow-lifted)]">
                {segment.item.tactic}
              </span>
            ) : null}
          </button>
        );
      })}
    </p>
  );
}
