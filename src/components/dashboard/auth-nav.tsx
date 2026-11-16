import { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth/auth-context";
import { useAvatarUrl } from "@/lib/dashboard/use-avatar-url";
import { useNotifications } from "@/lib/dashboard/queries";
import { UserAvatar } from "@/components/dashboard/user-avatar";
import { cn } from "@/lib/utils";
import {
  LogOut,
  User,
  Settings,
  ChevronDown,
  LayoutDashboard,
  ScanLine,
  History,
  Bell,
} from "lucide-react";

const NAV = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/scan", label: "Scanner" },
  { to: "/history", label: "History" },
  { to: "/admin", label: "Admin" },
] as const;

/** Top navigation bar for authenticated surfaces. */
export function AuthNav() {
  const { user, profile, signOut } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const avatarUrl = useAvatarUrl(profile?.avatar_url);
  const { data: notifications } = useNotifications(20);
  const unread = (notifications ?? []).filter((n) => !n.is_read).length;

  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    function handleEscape(e: KeyboardEvent) {
      if (e.key === "Escape") setMenuOpen(false);
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  async function handleSignOut() {
    setMenuOpen(false);
    await queryClient.cancelQueries();
    queryClient.clear();
    await signOut();
    navigate({ to: "/auth", search: {}, replace: true });
  }

  const displayName = profile?.display_name ?? user?.email?.split("@")[0] ?? "Account";
  return (
    <header className="sticky top-0 z-50 border-b border-hairline bg-deep/80 backdrop-blur-xl pt-safe">
      <div className="mx-auto flex h-16 max-w-[86rem] items-center justify-between gap-4 px-4 sm:px-6 md:px-10">
        <div className="flex items-center gap-8">
          <Link to="/dashboard" className="flex items-center gap-2.5 font-display text-lg tracking-tight">
            <img src="/favicon.png" alt="ShieldOne Logo" className="size-6 rounded-[24%] shadow-sm" />
            <span>Shield<span className="text-signal">One</span></span>
          </Link>

          <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
            {NAV.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                activeProps={{ className: "bg-signal/15 text-signal" }}
                inactiveProps={{ className: "text-muted-foreground hover:text-foreground" }}
                className="rounded-pill px-4 py-2 font-mono text-[0.6875rem] uppercase tracking-[0.14em] transition-colors duration-300"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/notifications"
            aria-label={unread > 0 ? `Notifications, ${unread} unread` : "Notifications"}
            className="relative flex size-10 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors duration-300 hover:border-signal/40 hover:text-foreground active:scale-95"
          >
            <Bell className="size-4" aria-hidden />
            {unread > 0 ? (
              <span
                aria-hidden
                className="absolute right-2 top-2 size-2 rounded-full bg-signal ring-2 ring-deep"
              />
            ) : null}
          </Link>

          <div className="relative" ref={menuRef}>
            <button
              onClick={() => setMenuOpen((v) => !v)}
              aria-expanded={menuOpen}
              aria-haspopup="menu"
              className="flex min-h-[40px] items-center gap-2 rounded-pill border border-border px-2.5 py-1.5 transition-colors duration-300 hover:border-signal/40 active:scale-95"
            >
              <UserAvatar url={avatarUrl} name={displayName} size="size-7" className="text-xs" />
              <span className="hidden max-w-[12ch] truncate text-sm text-foreground sm:block">
                {displayName}
              </span>
              <ChevronDown
                className={cn(
                  "size-4 text-muted-foreground transition-transform duration-300",
                  menuOpen && "rotate-180",
                )}
                aria-hidden
              />
            </button>

            {menuOpen && (
              <div role="menu" className="glass absolute right-0 top-full mt-2 w-60 max-w-[calc(100vw-2rem)] rounded-xl p-2 shadow-2xl">
                <div className="border-b border-hairline px-3 py-3">
                  <p className="truncate text-sm font-medium text-foreground">{displayName}</p>
                  {user?.email && (
                    <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                  )}
                </div>
                <div className="py-1 md:hidden">
                  <MenuItem
                    icon={<LayoutDashboard className="size-4" />}
                    label="Dashboard"
                    to="/dashboard"
                    onClick={() => setMenuOpen(false)}
                  />
                  <MenuItem
                    icon={<ScanLine className="size-4" />}
                    label="Scanner"
                    to="/scan"
                    onClick={() => setMenuOpen(false)}
                  />
                  <MenuItem
                    icon={<History className="size-4" />}
                    label="History"
                    to="/history"
                    onClick={() => setMenuOpen(false)}
                  />
                </div>
                <div className="py-1">
                  <MenuItem
                    icon={<User className="size-4" />}
                    label="Profile"
                    to="/profile"
                    onClick={() => setMenuOpen(false)}
                  />
                  <MenuItem
                    icon={<Settings className="size-4" />}
                    label="Settings"
                    to="/settings"
                    onClick={() => setMenuOpen(false)}
                  />
                </div>
                <div className="border-t border-hairline pt-1">
                  <button
                    role="menuitem"
                    onClick={() => void handleSignOut()}
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-danger transition-colors duration-200 hover:bg-danger/10"
                  >
                    <LogOut className="size-4" aria-hidden />
                    Sign out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

function MenuItem({
  icon,
  label,
  to,
  onClick,
}: {
  icon: React.ReactNode;
  label: "Dashboard" | "Scanner" | "History" | "Profile" | "Settings" | "Admin";
  to: "/dashboard" | "/scan" | "/history" | "/profile" | "/settings" | "/admin";
  onClick: () => void;
}) {
  return (
    <Link
      to={to}
      role="menuitem"
      onClick={onClick}
      className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-foreground/80 transition-colors duration-200 hover:bg-surface-raised hover:text-foreground"
    >
      {icon}
      {label}
    </Link>
  );
}
