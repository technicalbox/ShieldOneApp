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
      <section aria-labelledby="actions-heading" className="glass rounded-2xl p-6 md:p-8">
        <p className="label-mono mb-4">Quick actions</p>
        <h2
          id="actions-heading"
          className="font-display text-xl font-medium tracking-tight text-foreground"
        >
          Run a scan
        </h2>

        <div className="mt-5 grid grid-cols-2 gap-3">
          {ACTIONS.map(({ icon: Icon, label, desc, mode }) => (
            <Link
              key={label}
              to="/scan"
              search={{ mode }}
              className="group relative rounded-xl border border-hairline bg-surface/40 p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-signal/30"
            >
              <div className="mb-3 flex size-9 items-center justify-center rounded-lg bg-signal/12 text-signal">
                <Icon className="size-5" aria-hidden />
              </div>
              <p className="text-sm font-medium text-foreground">{label}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">{desc}</p>
            </Link>
          ))}
        </div>

        <Action asChild variant="signal" size="md" dot className="mt-5 w-full justify-center">
          <Link to="/scan" search={{ mode: "text" as ScanInputType }}>
            Open the scanner
          </Link>
        </Action>
      </section>
    </Reveal>
  );
}
