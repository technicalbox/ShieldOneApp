import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

type SectionProps = ComponentProps<"section"> & {
  /** Anchor id used by the persistent nav pill. */
  id: string;
  children: ReactNode;
};

/**
 * Every landing chapter uses this shell so rhythm, gutters, and max width
 * are identical across the whole experience.
 */
export function Section({ id, className, children, ...props }: SectionProps) {
  return (
    <section
      id={id}
      className={cn(
        "relative w-full px-6 py-28 md:px-10 md:py-40 lg:px-16",
        className,
      )}
      {...props}
    >
      <div className="mx-auto w-full max-w-[86rem]">{children}</div>
    </section>
  );
}
