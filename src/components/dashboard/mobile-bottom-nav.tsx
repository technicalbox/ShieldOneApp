import { Link, useRouterState } from "@tanstack/react-router";
import { LayoutDashboard, ScanLine, History, Settings } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { to: "/dashboard" as const, label: "Home", icon: LayoutDashboard },
  { to: "/scan" as const, label: "Scan", icon: ScanLine, highlight: true },
  { to: "/history" as const, label: "History", icon: History },
  { to: "/settings" as const, label: "Settings", icon: Settings },
];

/**
 * Mobile bottom navigation bar for Android and touch devices.
 * Respects safe-area insets, provides minimum 48px touch targets,
 * and keeps primary scanning action within effortless one-handed thumb reach.
 */
export function MobileBottomNav() {
  const routerState = useRouterState();
  const currentPath = routerState.location.pathname;

  return (
    <nav
      aria-label="Bottom Navigation"
      className="fixed inset-x-0 bottom-0 z-40 block border-t border-hairline bg-deep/95 backdrop-blur-2xl md:hidden pb-safe"
    >
      <div className="flex h-16 items-center justify-around px-2">
        {NAV_ITEMS.map(({ to, label, icon: Icon, highlight }) => {
          const isActive =
            to === "/dashboard"
              ? currentPath === "/dashboard"
              : currentPath.startsWith(to);

          return (
            <Link
              key={to}
              to={to}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "relative flex flex-1 flex-col items-center justify-center py-1 min-h-[48px] text-xs font-medium transition-colors select-none",
                isActive ? "text-signal" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {highlight ? (
                <div
                  className={cn(
                    "flex size-11 items-center justify-center rounded-full transition-all duration-300",
                    isActive
                      ? "bg-signal text-deep shadow-[0_0_20px_rgba(74,127,167,0.5)]"
                      : "bg-surface-raised text-signal border border-hairline",
                  )}
                >
                  <Icon className="size-5" aria-hidden />
                </div>
              ) : (
                <>
                  <Icon className="size-5 transition-transform duration-200" aria-hidden />
                  <span className="mt-1 text-[0.625rem] tracking-wider uppercase font-mono">
                    {label}
                  </span>
                </>
              )}
              {isActive && !highlight ? (
                <span className="absolute bottom-1 size-1 rounded-full bg-signal" aria-hidden />
              ) : null}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

