import { Link } from "@tanstack/react-router";
import { Bell, Check } from "lucide-react";
import { Reveal } from "@/components/primitives/reveal";
import {
  useNotifications,
  useMarkNotificationRead,
  relativeTime,
} from "@/lib/dashboard/queries";
import { cn } from "@/lib/utils";

/** Notifications — real rows from the user's own notification feed. */
export function NotificationsPanel() {
  const { data: notifications, isPending } = useNotifications(5);
  const markRead = useMarkNotificationRead();
  const items = notifications ?? [];
  const unread = items.filter((n) => !n.is_read);

  return (
    <Reveal delay={0.25}>
      <section aria-labelledby="notifications-heading" className="glass rounded-2xl p-4 sm:p-6 md:p-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Bell className="size-5 text-signal" aria-hidden />
            <h2
              id="notifications-heading"
              className="font-display text-xl font-medium tracking-tight text-foreground"
            >
              Notifications
            </h2>
          </div>
          <span className="font-mono text-[0.625rem] uppercase tracking-[0.14em] text-muted-foreground">
            {unread.length} new
          </span>
        </div>

        {isPending ? (
          <p className="mt-6 text-sm text-muted-foreground">Loading…</p>
        ) : items.length > 0 ? (
          <>
            <ul className="mt-6 flex flex-col gap-2">
              {items.map((n) => (
                <li
                  key={n.id}
                  className={cn(
                    "rounded-xl border p-4",
                    n.is_read
                      ? "border-hairline bg-surface/20"
                      : "border-signal/25 bg-signal/[0.06]",
                  )}
                >
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-sm text-foreground">{n.title}</p>
                    {!n.is_read ? (
                      <button
                        type="button"
                        onClick={() => markRead.mutate([n.id])}
                        aria-label={`Mark "${n.title}" as read`}
                        className="shrink-0 text-muted-foreground transition-colors hover:text-signal"
                      >
                        <Check className="size-4" aria-hidden />
                      </button>
                    ) : null}
                  </div>
                  {n.body ? (
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{n.body}</p>
                  ) : null}
                  <p className="mt-2 font-mono text-[0.625rem] uppercase tracking-[0.14em] text-muted-foreground/70">
                    {relativeTime(n.created_at)}
                  </p>
                </li>
              ))}
            </ul>
            <Link
              to="/notifications"
              className="mt-5 inline-block font-mono text-[0.625rem] uppercase tracking-[0.14em] text-signal hover:text-signal-dim"
            >
              View all notifications
            </Link>
          </>
        ) : (
          <div className="mt-6 flex flex-col items-center gap-4 rounded-xl border border-dashed border-hairline py-12 text-center">
            <div className="flex size-12 items-center justify-center rounded-full bg-surface-raised">
              <Bell className="size-6 text-muted-foreground" aria-hidden />
            </div>
            <div>
              <p className="text-sm text-foreground">All clear</p>
              <p className="mt-1 max-w-[32ch] text-xs leading-relaxed text-muted-foreground">
                You will be notified here about emerging threats, scan results, and safety
                updates.
              </p>
            </div>
          </div>
        )}
      </section>
    </Reveal>
  );
}
