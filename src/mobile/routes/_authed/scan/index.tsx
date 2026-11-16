import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Image, Link2, Lock, MessageSquareText, QrCode } from "lucide-react";
import { Card, PageHead, Reveal } from "@/mobile/components/kit";
import { ScanRow } from "@/mobile/components/scanlist";
import { useStore } from "@/mobile/lib/store";
import { useT } from "@/mobile/lib/i18n";

export const Route = createFileRoute("/_authed/scan/")({
  head: () => ({ meta: [{ title: "Scan Center — ShieldOne" }, { name: "description", content: "Choose a message, link, screenshot or QR code to check." }, { property: "og:title", content: "Scan Center — ShieldOne" }, { property: "og:description", content: "Check something suspicious." }] }),
  component: ScanCenter,
});

const ITEMS = [
  { to: "/scan/message", t: "Message Scanner", d: "Paste an SMS or WhatsApp message.", i: MessageSquareText },
  { to: "/scan/link", t: "Link Scanner", d: "Check a website address before opening.", i: Link2 },
  { to: "/scan/screenshot", t: "Screenshot Scanner", d: "Check a screenshot of a message or offer.", i: Image },
  { to: "/scan/qr", t: "QR & Payment Scanner", d: "See where a QR code really leads.", i: QrCode },
] as const;

function ScanCenter() {
  const t = useT();
  const scans = useStore((s) => s.scans);
  return (
    <div className="pt-safe">
      <PageHead title={t("What would you like to check?")} desc="Choose something suspicious and let ShieldOne help you understand the risk." />
      <div className="space-y-3">
        {ITEMS.map((x, i) => (
          <Reveal key={x.to} delay={i * 50}>
            <Link to={x.to} className="press flex items-center gap-4 rounded-3xl glass p-5 ">
              <div className="grid size-14 shrink-0 place-items-center rounded-2xl bg-primary-soft text-primary"><x.i className="size-6" /></div>
              <div className="min-w-0 flex-1"><p className="font-bold">{x.t}</p><p className="text-sm text-muted-foreground">{x.d}</p></div>
              <div className="grid size-10 shrink-0 place-items-center rounded-full bg-ink text-ink-foreground"><ArrowRight className="size-4" /></div>
            </Link>
          </Reveal>
        ))}
      </div>
      {scans.length > 0 && (
        <Reveal className="mt-8">
          <div className="mb-3 flex items-center justify-between"><h2 className="text-xl font-bold">Recent scans</h2><Link to="/history" className="text-sm font-semibold text-primary">Scan History</Link></div>
          <Card className="p-2">{scans.slice(0, 3).map((s) => <ScanRow key={s.id} s={s} />)}</Card>
        </Reveal>
      )}
      <p className="mt-6 flex items-start gap-2 px-1 text-xs leading-relaxed text-muted-foreground"><Lock className="mt-0.5 size-3.5 shrink-0" />Checks run on this phone using known scam patterns. What you check is not sent anywhere.</p>
    </div>
  );
}
