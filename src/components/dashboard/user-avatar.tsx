import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

type Props = {
  url: string | null;
  name: string;
  /** Tailwind size utility, e.g. "size-7". */
  size: string;
  className?: string;
  alt?: string;
};

function initialsOf(name: string) {
  return (
    name
      .split(/[\s@._]+/)
      .filter(Boolean)
      .map((part) => part[0])
      .slice(0, 2)
      .join("")
      .toUpperCase() || "?"
  );
}

/**
 * Avatar that degrades to initials whenever the image cannot be fetched —
 * Google profile URLs regularly fail, and a broken image icon is worse than
 * a clean monogram.
 */
export function UserAvatar({ url, name, size, className, alt = "" }: Props) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [url]);

  if (url && !failed) {
    return (
      <img
        src={url}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={cn(size, "rounded-full border border-hairline object-cover", className)}
      />
    );
  }

  return (
    <span
      aria-hidden={alt === "" ? true : undefined}
      className={cn(
        size,
        "flex items-center justify-center rounded-full bg-signal/20 font-mono font-medium text-signal",
        className,
      )}
    >
      {initialsOf(name)}
    </span>
  );
}
