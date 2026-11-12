import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/** The one glass surface in the system. Never restyle it locally. */
export function GlassPanel({
  className,
  children,
  ...props
}: ComponentProps<"div">) {
  return (
    <div className={cn("glass rounded-2xl", className)} {...props}>
      {children}
    </div>
  );
}

export function Eyebrow({ className, children, ...props }: ComponentProps<"p">) {
  return (
    <p className={cn("label-mono flex items-center gap-2", className)} {...props}>
      <span aria-hidden className="inline-block h-px w-6 bg-signal/60" />
      {children}
    </p>
  );
}

type SignalTagProps = ComponentProps<"span"> & {
  tone?: "safe" | "caution" | "danger" | "unknown";
};

const toneClass: Record<NonNullable<SignalTagProps["tone"]>, string> = {
  safe: "text-safe border-safe/30 bg-safe/10",
  caution: "text-caution border-caution/30 bg-caution/10",
  danger: "text-danger border-danger/30 bg-danger/10",
  unknown: "text-unknown border-unknown/30 bg-unknown/10",
};

export function SignalTag({
  tone = "unknown",
  className,
  children,
  ...props
}: SignalTagProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-pill border px-3 py-1 font-mono text-[0.6875rem] uppercase tracking-[0.14em]",
        toneClass[tone],
        className,
      )}
      {...props}
    >
      {children}
    </span>
  );
}
