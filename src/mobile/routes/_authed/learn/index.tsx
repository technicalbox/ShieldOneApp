import { createFileRoute, Link } from "@tanstack/react-router";
import { BadgeCheck, CreditCard, Fish, KeyRound, Link2, QrCode, ShoppingBag, Smartphone, Users } from "lucide-react";
import { PageHead, Reveal } from "@/mobile/components/kit";
import { LESSONS } from "@/mobile/lib/lessons";
import { useStore } from "@/mobile/lib/store";
import { useT } from "@/mobile/lib/i18n";

export const ICONS: Record<string, typeof Fish> = { phishing: Fish, otp: Smartphone, links: Link2, qr: QrCode, shopping: ShoppingBag, passwords: KeyRound, social: Users, upi: CreditCard };

export const Route = createFileRoute("/_authed/learn/")({
  head: () => ({ meta: [{ title: "Learn to Stay Safe — ShieldOne" }, { name: "description", content: "Simple lessons to help you recognise online scams." }, { property: "og:title", content: "Learn to Stay Safe" }, { property: "og:description", content: "Simple lessons on online scams." }] }),
  component: Learn,
});

function Learn() {
  const t = useT();
  const lang = useStore((s) => s.lang);
  const done = useStore((s) => s.completed);
  return (
    <div className="pt-safe">
      <PageHead title={t("Learn to Stay Safe")} desc="Simple lessons to help you recognise online scams." />
      <div className="mb-5 rounded-3xl glass p-5 ">
        <div className="flex justify-between text-sm font-semibold"><span>Your progress</span><span className="tabular-nums">{done.length}/{LESSONS.length}</span></div>
        <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-secondary"><div className="h-full rounded-full bg-primary transition-[width] duration-700" style={{ width: `${(done.length / LESSONS.length) * 100}%` }} /></div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {LESSONS.map((l, i) => {
          const I = ICONS[l.id]; const isDone = done.includes(l.id);
          return (
            <Reveal key={l.id} delay={(i % 2) * 60}>
              <Link to="/learn/$id" params={{ id: l.id }} className="press relative flex h-full flex-col rounded-3xl glass p-4 ">
                <div className="grid size-11 place-items-center rounded-2xl bg-primary-soft text-primary"><I className="size-5" /></div>
                {isDone && <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-safe-soft px-2 py-0.5 text-[11px] font-bold text-safe"><BadgeCheck className="size-3" />Done</span>}
                <p className="mt-4 font-bold leading-tight">{lang === "te" ? l.titleTe : l.title}</p>
                <p className="mt-1 line-clamp-2 text-[13px] text-muted-foreground">{lang === "te" ? l.introTe : l.intro}</p>
              </Link>
            </Reveal>
          );
        })}
      </div>
    </div>
  );
}
