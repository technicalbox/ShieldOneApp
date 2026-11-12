import { Section } from "@/components/primitives/section";
import { Eyebrow, GlassPanel, SignalTag } from "@/components/primitives/surfaces";
import { Reveal } from "@/components/primitives/reveal";
import { DemoCta } from "@/components/landing/account-cta";

const SIGNALS = [
  ["Urgency", "“within 30 minutes” forces a decision before verification."],
  ["Borrowed authority", "Claims a bank name the sending domain does not own."],
  ["Shortened link", "Destination hidden behind a redirect chain."],
  ["Payment pull", "Asks you to approve a collect request, not receive money."],
];

/** Answers: is this safe — shown, not promised. */
export function ScannerTeaser() {
  return (
    <Section id="scanner">
      <div className="grid gap-14 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
        <div>
          <Reveal>
            <Eyebrow className="mb-8">Live scanner</Eyebrow>
          </Reveal>
          <Reveal delay={0.06}>
            <h2 className="display-lg max-w-[12ch] text-balance">
              The evidence, in your own words.
            </h2>
          </Reveal>
          <Reveal delay={0.12}>
            <p className="mt-8 max-w-[46ch] text-base leading-relaxed text-muted-foreground">
              Paste text, a link, a screenshot or a QR image. ShieldOne highlights the
              exact fragments that changed its mind, and tells you how sure it is.
            </p>
          </Reveal>
          <Reveal delay={0.18}>
            <div className="mt-10">
              <DemoCta size="md" dot />
              <p className="mt-4 max-w-[38ch] text-xs leading-relaxed text-muted-foreground">
                Four real scam messages, already analysed. No account needed.
              </p>
            </div>
          </Reveal>
        </div>


        <Reveal delay={0.1}>
          <GlassPanel className="p-7 md:p-9">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="label-mono">Sample analysis</p>
              <SignalTag tone="danger">Likely fraud · high confidence</SignalTag>
            </div>

            <p className="mt-6 rounded-xl bg-surface/70 p-5 text-sm leading-relaxed">
              Dear customer, your account will be <mark className="rounded bg-danger/25 px-1 text-danger-foreground">suspended within 30 minutes</mark>. Verify now at{" "}
              <mark className="rounded bg-danger/25 px-1 text-danger-foreground">hdfc-verify.link/x8s</mark> and approve the{" "}
              <mark className="rounded bg-caution/25 px-1 text-caution">₹1 collect request</mark> to restore access.
            </p>

            <ul className="mt-6 space-y-4">
              {SIGNALS.map(([title, body]) => (
                <li key={title} className="flex gap-4 border-t border-border pt-4">
                  <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-signal" />
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    <span className="text-foreground">{title}. </span>
                    {body}
                  </p>
                </li>
              ))}
            </ul>

            <p className="mt-7 text-sm leading-relaxed text-foreground/85">
              Recommendation: do not approve the request. Banks never restore access
              through a collect. Verify by calling the number on your card.
            </p>
          </GlassPanel>
        </Reveal>
      </div>
    </Section>
  );
}
