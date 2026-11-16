import { createFileRoute, Link, Outlet, useLocation, useNavigate } from "@tanstack/react-router";
import { BookOpen, History, Home, ScanLine, User } from "lucide-react";
import { useEffect } from "react";
import { useHydratedStore, useStore } from "@/mobile/lib/store";
import { useT } from "@/mobile/lib/i18n";
import { cn } from "@/mobile/lib/utils";

export const Route = createFileRoute("/_authed")({ component: AuthedLayout });

const TABS = [
  { to: "/home", label: "Home", icon: Home, match: ["/home", "/notifications", "/report", "/settings"] },
  { to: "/scan", label: "Scan", icon: ScanLine, match: ["/scan", "/result"] },
  { to: "/learn", label: "Learn", icon: BookOpen, match: ["/learn"] },
  { to: "/history", label: "History", icon: History, match: ["/history"] },
  { to: "/profile", label: "Profile", icon: User, match: ["/profile"] },
] as const;

function AuthedLayout() {
  const hydrated = useHydratedStore();
  const session = useStore((s) => s.session);
  const nav = useNavigate();
  const { pathname } = useLocation();
  const t = useT();
  useEffect(() => { if (hydrated && !session) nav({ to: "/welcome", replace: true }); }, [hydrated, session, nav]);
  if (!hydrated || !session) return null;
  return (
    <>
      <main key={pathname} className="screen-in pb-nav px-5">
        <Outlet />
      </main>
      <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-30 mx-auto max-w-md px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <div className="relative grid grid-cols-5 rounded-[26px] glass p-1.5">
          <span aria-hidden className="nav-pill absolute inset-y-1.5 left-1.5 rounded-[20px] bg-card shadow-card" style={{ width: "calc((100% - 0.75rem) / 5)", transform: `translateX(${Math.max(0, TABS.findIndex((tb) => tb.match.some((m) => pathname.startsWith(m)))) * 100}%)` }} />
          {TABS.map((tab) => {
            const active = tab.match.some((m) => pathname.startsWith(m));
            const I = tab.icon;
            return (
              <Link key={tab.to} to={tab.to} aria-current={active ? "page" : undefined}
                className={cn("press relative flex h-14 flex-col items-center justify-center gap-0.5 rounded-[20px] text-[11px] transition-colors duration-300", active ? "font-semibold text-foreground" : "font-medium text-muted-foreground hover:text-foreground")}>
                <I className={cn("size-5 transition-transform duration-300", active && "-translate-y-0.5 scale-110")} strokeWidth={active ? 2.2 : 1.6} />
                <span className="max-w-full truncate px-1">{t(tab.label)}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
