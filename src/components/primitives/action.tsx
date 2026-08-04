import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "@radix-ui/react-slot";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const actionVariants = cva(
  "group relative inline-flex items-center gap-3 rounded-pill font-medium transition-all duration-300 ease-out-expo disabled:pointer-events-none disabled:opacity-50 disabled:cursor-not-allowed",
  {
    variants: {
      variant: {
        signal:
          "bg-primary text-primary-foreground hover:bg-signal active:bg-signal-dim active:text-deep hover:shadow-[var(--shadow-signal)] hover:-translate-y-0.5",
        glass: "glass text-foreground hover:border-signal/40 hover:-translate-y-0.5",
        ghost: "text-muted-foreground hover:text-foreground",
      },
      size: {
        sm: "h-9 px-4 text-sm",
        md: "h-11 px-5 text-sm",
        lg: "h-14 px-7 text-base",
      },
    },
    defaultVariants: { variant: "signal", size: "md" },
  },
);

type ActionProps = ComponentProps<"button"> &
  VariantProps<typeof actionVariants> & {
    asChild?: boolean;
    /** Trailing status dot, used for primary calls to action. */
    dot?: boolean;
  };

export function Action({
  className,
  variant,
  size,
  asChild,
  dot,
  children,
  ...props
}: ActionProps) {
  const Comp = asChild ? Slot : "button";
  return (
    <Comp className={cn(actionVariants({ variant, size }), className)} {...props}>
      <span className="relative z-10 flex items-center gap-3">
        {children}
        {dot ? (
          <span
            aria-hidden
            className={cn(
              "size-2 rounded-full transition-transform duration-300 ease-out-expo group-hover:scale-125",
              variant === "signal" ? "bg-primary-foreground/70" : "bg-signal",
            )}
          />
        ) : null}
      </span>
    </Comp>
  );
}

export { actionVariants };
