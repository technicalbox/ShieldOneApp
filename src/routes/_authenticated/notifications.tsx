import { createFileRoute, Link } from "@tanstack/react-router";
import { Bell, Check, CheckCheck } from "lucide-react";
import { Reveal } from "@/components/primitives/reveal";
import { Eyebrow } from "@/components/primitives/surfaces";
import { Action } from "@/components/primitives/action";
import {
  useNotifications,
  useMarkNotificationRead,
  relativeTime,
} from "@/lib/dashboard/queries";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/notifications")({
  head: () => ({
    meta: [
      { title: "Notifications — ShieldOne" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: NotificationsPage,
});

function NotificationsPage() {
  const { data: notifications, isPending } = useNotifications();
  const markRead = useMarkNotificationRead();
  const items = notifications ?? [];
  const unread = items.filter((n) => !n.is_read);

  return (
    <main className="grain relative min-h-[100svh] bg-deep">
      <div className="relative z-10 mx-auto w-full max-w-[56rem] px-4 py-6 sm:px-6 sm:py-10 md:px-10 md:py-16">
        <Reveal>
          <Eyebrow className="mb-2 sm:mb-4">Notifications</Eyebrow>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h1 className="font-display text-2xl sm:text-3xl md:text-5xl font-medium leading-[1.05] tracking-tight text-foreground">
              What needs your attention.
            </h1>
            {unread.length > 0 ? (
              <button
                type="button"
                onClick={() => markRead.mutate(unread.map((n) => n.id))}
                disabled={markRead.isPending}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-pill border border-hairline px-4 py-2 font-mono text-[0.6875rem] uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:border-signal/40 hover:text-foreground disabled:opacity-50 active:scale-95"
              >
                <CheckCheck className="size-4" aria-hidden />
                Mark all read
              </button>
            ) : null}
          </div>
        </Reveal>

        <div className="mt-8 sm:mt-10">
          {isPending ? (
            <p className="text-sm text-muted-foreground">Loading…</p>
          ) : items.length === 0 ? (
            <Reveal delay={0.08}>
              <div className="glass flex flex-col items-center gap-5 rounded-2xl p-6 py-10 sm:py-16 text-center">
                <div className="flex size-14 items-center justify-center rounded-full bg-surface-raised">
                  <Bell className="size-6 text-muted-foreground" aria-hidden />
                </div>
                <div>
                  <p className="font-display text-xl font-medium tracking-tight text-foreground">
                    Nothing to report
                  </p>
                  <p className="mt-2 max-w-[44ch] text-sm leading-relaxed text-muted-foreground">
                    Scan results that need follow-up and emerging threats relevant to you will
                    arrive here. Silence means there is nothing outstanding.
                  </p>
                </div>
                <Action variant="glass" size="md" asChild className="min-h-[44px]">
                  <Link to="/dashboard">Back to dashboard</Link>
                </Action>
              </div>
            </Reveal>
          ) : (
            <ul className="flex flex-col gap-3">
              {items.map((n) => (
                <li
                  key={n.id}
                  className={cn(
                    "glass rounded-2xl p-4 sm:p-5 md:p-6",
                    !n.is_read && "border-signal/25 bg-signal/[0.06]",
                  )}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-sm font-medium text-foreground">{n.title}</p>
                      {n.body ? (
                        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                          {n.body}
                        </p>
                      ) : null}
                      <p className="mt-3 font-mono text-[0.625rem] uppercase tracking-[0.14em] text-muted-foreground/70">
                        {relativeTime(n.created_at)}
                      </p>
                    </div>
                    {!n.is_read ? (
                      <button
                        type="button"
                        onClick={() => markRead.mutate([n.id])}
                        className="inline-flex shrink-0 items-center gap-2 rounded-pill border border-hairline px-3 py-1.5 font-mono text-[0.625rem] uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:border-signal/40 hover:text-signal"
                      >
                        <Check className="size-3.5" aria-hidden />
                        Read
                      </button>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </main>
  );
}
