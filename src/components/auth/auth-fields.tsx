import { cn } from "@/lib/utils";
import type { ComponentProps } from "react";

/** Input field styled in the ShieldOne design language. */
export function AuthInput({ className, ...props }: ComponentProps<"input">) {
  return (
    <input
      className={cn(
        "w-full rounded-xl border border-border bg-surface/60 px-4 py-3 text-sm text-foreground",
        "placeholder:text-muted-foreground/70 transition-all duration-300",
        "focus:border-signal/50 focus:outline-none focus:ring-2 focus:ring-signal/20",
        className,
      )}
      {...props}
    />
  );
}

export function AuthLabel({ className, ...props }: ComponentProps<"label">) {
  return (
    <label
      className={cn("label-mono mb-2 block text-foreground/70", className)}
      {...props}
    />
  );
}

export function AuthFieldError({ children }: { children: React.ReactNode }) {
  if (!children) return null;
  return (
    <p className="mt-2 text-xs leading-relaxed text-danger">
      {children}
    </p>
  );
}

export function AuthErrorCard({
  message,
  dataSafe,
  nextStep,
}: {
  message: string;
  dataSafe: string;
  nextStep: string;
}) {
  return (
    <div
      role="alert"
      className="rounded-xl border border-danger/30 bg-danger/10 px-4 py-4"
    >
      <p className="text-sm font-medium text-danger">{message}</p>
      <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{dataSafe}</p>
      <p className="mt-1 text-xs leading-relaxed text-foreground/70">{nextStep}</p>
    </div>
  );
}
