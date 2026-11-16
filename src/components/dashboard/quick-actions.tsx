import { Link } from "@tanstack/react-router";
import { Reveal } from "@/components/primitives/reveal";
import { Action } from "@/components/primitives/action";
import { ScanLine, Link2, QrCode, FileImage } from "lucide-react";
import type { ScanInputType } from "@/lib/scan/types";

const ACTIONS: Array<{
  mode: ScanInputType;
  icon: typeof ScanLine;
  label: string;
  desc: string;
}> = [
  { mode: "text", icon: ScanLine, label: "Scan text", desc: "Paste a message or email" },
  { mode: "url", icon: Link2, label: "Check a link", desc: "Verify a URL before clicking" },
  {
    mode: "image",
    icon: FileImage,
    label: "Read a screenshot",
    desc: "Extract and analyse the text",
  },
  { mode: "qr", icon: QrCode, label: "Scan a QR code", desc: "Inspect before you scan" },
];

/** Quick action cards — each opens the scanner already on the right input mode. */
export function QuickActions() {
  return (
    <Reveal delay={0.15}>
      <section aria-labelledby="actions-heading" className="glass rounded-2xl p-4 sm:p-6 md:p-8">
        <p className="label-mono mb-2 sm:mb-4">Quick actions</p>
        <h2
          id="actions-heading"
          className="font-display text-xl font-medium tracking-tight text-foreground"
        >
          Run a scan
        </h2>

        <div className="mt-4 sm:mt-5 grid grid-cols-2 gap-2.5 sm:gap-3">
          {ACTIONS.map(({ icon: Icon, label, desc, mode }) => (
            <Link
              key={label}
              to="/scan"
              search={{ mode }}
              className="group relative flex flex-col justify-between rounded-xl border border-hairline bg-surface/40 p-3 sm:p-4 min-h-[92px] transition-all duration-300 hover:-translate-y-0.5 hover:border-signal/30 active:scale-95"
            >
              <div>
                <div className="mb-2.5 flex size-8 sm:size-9 items-center justify-center rounded-lg bg-signal/12 text-signal">
                  <Icon className="size-4 sm:size-5" aria-hidden />
                </div>
                <p className="text-xs sm:text-sm font-medium text-foreground leading-snug">{label}</p>
              </div>
              <p className="mt-1 text-[0.6875rem] sm:text-xs text-muted-foreground line-clamp-1">{desc}</p>
            </Link>
          ))}
        </div>

        <Action asChild variant="signal" size="md" dot className="mt-4 sm:mt-5 w-full justify-center min-h-[48px]">
          <Link to="/scan" search={{ mode: "text" as ScanInputType }}>
            Open the scanner
          </Link>
        </Action>
      </section>
    </Reveal>
  );
}
