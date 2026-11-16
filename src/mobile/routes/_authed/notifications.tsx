import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { BellOff, FileCheck2, Lightbulb, ShieldAlert, UserRound } from "lucide-react";
import { EmptyState, PageHead, Reveal, TopBar } from "@/mobile/components/kit";
import { fmtTime } from "@/mobile/components/scanlist";
import { setState, useStore, type Notice } from "@/mobile/lib/store";
import { cn } from "@/mobile/lib/utils";

export const Route = createFileRoute("/_authed/notifications")({
  head: () => ({ meta: [{ title: "Notifications — ShieldOne" }, { name: "description", content: "Security alerts, tips and updates." }, { property: "og:title", content: "Notifications" }, { property: "og:description", content: "Security alerts, tips and updates." }] }),
  component: Notifications,
});

const ICON = { security: [ShieldAlert, "bg-danger-soft text-danger"], tip: [Lightbulb, "bg-warn-soft text-warn"], report: [FileCheck2, "bg-safe-soft text-safe"], account: [UserRound, "bg-primary-soft text-primary"] } as const;

function group(n: number) {
  const d = new Date(n); const today = new Date(); today.setHours(0, 0, 0, 0);
  if (d >= today) return "Today"; if (d.getTime() >= today.getTime() - 864e5) return "Yesterday"; return "Earlier";
}

function Notifications() {
  const notices = useStore((s) => s.notices);
  const nav = useNavigate();
  const read = (id: string) => setState((s) => ({ notices: s.notices.map((n) => (n.id === id ? { ...n, read: true } : n)) }));
  const open = (n: Notice) => { read(n.id); if (n.to) nav({ to: n.to as "/home" }); };
  const unread = notices.some((n) => !n.read);
  return (
    <div>
      <TopBar title="" right={unread ? <button onClick={() => setState((s) => ({ notices: s.notices.map((n) => ({ ...n, read: true })) }))} className="whitespace-nowrap text-sm font-semibold text-primary">Mark all read</button> : undefined} />
      <PageHead title="Notifications" />
      {!notices.length ? <EmptyState icon={<BellOff className="size-7" />} title="You're all caught up" body="Alerts from your scans and safety tips will appear here." /> :
        (["Today", "Yesterday", "Earlier"] as const).map((g) => {
          const items = notices.filter((n) => group(n.createdAt) === g); if (!items.length) return null;
          return (
            <Reveal key={g} className="mb-6">
              <p className="mb-2 px-1 text-sm font-bold text-muted-foreground">{g}</p>
              <div className="space-y-2">
                {items.map((n) => { const [I, cls] = ICON[n.kind]; return (
                  <div key={n.id} className={cn("flex items-start gap-3 rounded-3xl p-4 shadow-card", n.read ? "bg-card/60" : "bg-card")}>
                    <button onClick={() => open(n)} className="flex min-w-0 flex-1 items-start gap-3 text-left">
                      <div className={cn("grid size-11 shrink-0 place-items-center rounded-2xl", cls)}><I className="size-5" /></div>
                      <div className="min-w-0"><p className={cn("font-semibold", !n.read && "font-bold")}>{n.title}{!n.read && <span className="ml-2 inline-block size-2 rounded-full bg-primary align-middle" aria-label="unread" />}</p><p className="text-sm text-muted-foreground">{n.body}</p><p className="mt-1 text-xs text-muted-foreground">{fmtTime(n.createdAt)}</p></div>
                    </button>
                    {!n.read && <button onClick={() => read(n.id)} className="shrink-0 text-xs font-semibold text-primary">Mark read</button>}
                  </div>); })}
              </div>
            </Reveal>
          );
        })}
    </div>
  );
}
