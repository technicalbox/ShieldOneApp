import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

const LINKS = [
  { id: "guardian", label: "Guardian" },
  { id: "reasoning", label: "Reasoning" },
  { id: "scanner", label: "Scanner" },
  { id: "platform", label: "Platform" },
  { id: "intelligence", label: "Intelligence" },
];

/** Persistent glass wayfinder. Bottom-center on desktop, top-safe on mobile. */
export function NavPill() {
  const [active, setActive] = useState<string>("guardian");
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActive(visible.target.id);
      },
      { rootMargin: "-45% 0px -45% 0px", threshold: [0, 0.25, 0.5] },
    );
    LINKS.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  return (
    <nav
      ref={ref}
      aria-label="Section navigation"
      className="fixed inset-x-0 bottom-5 z-50 flex justify-center px-4"
    >
      <ul className="glass flex items-center gap-1 rounded-pill p-1.5">
        {LINKS.map((link) => (
          <li key={link.id}>
            <a
              href={`#${link.id}`}
              aria-current={active === link.id ? "true" : undefined}
              className={cn(
                "block rounded-pill px-4 py-2 font-mono text-[0.6875rem] uppercase tracking-[0.14em] transition-colors duration-300",
                active === link.id
                  ? "bg-signal/15 text-signal"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {link.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
