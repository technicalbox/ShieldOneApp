import { Section } from "@/components/primitives/section";
import { Eyebrow, GlassPanel, SignalTag } from "@/components/primitives/surfaces";
import { Reveal } from "@/components/primitives/reveal";

const CHANNELS = [
  { name: "WhatsApp", note: "Impersonated family, urgent transfer" },
  { name: "UPI", note: "Collect request disguised as refund" },
  { name: "SMS", note: "Shortened link behind a bank alert" },
  { name: "Email", note: "Lookalike domain, real logo" },
  { name: "QR", note: "Overlaid code on a real payment sticker" },
  { name: "Voice", note: "Synthetic voice quoting real details" },
];

/** Answers: what am I actually up against? */
export function Threat() {
  return (
    <Section id="threat">
      <Reveal>
        <Eyebrow className="mb-8">The problem</Eyebrow>
      </Reveal>
      <div className="grid gap-14 lg:grid-cols-[1.1fr_1fr] lg:gap-24">
        <Reveal>
          <h2 className="display-lg max-w-[14ch] text-balance">
            Scams stopped looking like scams.
          </h2>
        </Reveal>
        <Reveal delay={0.08}>
          <div className="space-y-6 text-base leading-relaxed text-muted-foreground">
            <p>
              The spelling is correct. The logo is real. The sender knows your
              landlord&apos;s name. Modern fraud is generated, localised and
              personalised faster than any blocklist can be updated.
            </p>
            <p>
              Blocking is no longer enough. People need to see the manipulation
              itself — the urgency, the borrowed authority, the impossible reward —
              so they recognise the next one without us.
            </p>
            <SignalTag tone="caution">Detection alone teaches nothing</SignalTag>
          </div>
        </Reveal>
      </div>

      <div className="mt-20 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {CHANNELS.map((channel, index) => (
          <Reveal key={channel.name} delay={index * 0.04}>
            <GlassPanel className="h-full p-6">
              <p className="label-mono">{channel.name}</p>
              <p className="mt-3 text-sm leading-relaxed text-foreground/85">
                {channel.note}
              </p>
            </GlassPanel>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
