import { Section } from "@/components/primitives/section";
import { Eyebrow, GlassPanel } from "@/components/primitives/surfaces";
import { Reveal } from "@/components/primitives/reveal";


const CAMPAIGNS = [
  ["Refund collect requests", "Verified by 128 people", "Rising"],
  ["Fake HR offer letters", "Verified by 74 people", "Steady"],
  ["QR overlays at fuel stations", "Verified by 41 people", "Rising"],
];

/** Answers: what is happening right now, and to whom? */
export function Intelligence() {
  return (
    <Section id="intelligence">
      <Reveal>
        <Eyebrow className="mb-8">Threat intelligence</Eyebrow>
      </Reveal>
      <div className="grid gap-14 lg:grid-cols-[1fr_1fr] lg:gap-24">
        <Reveal>
          <h2 className="display-lg max-w-[14ch] text-balance">
            Every scan makes the next person safer.
          </h2>
        </Reveal>
        <Reveal delay={0.08}>
          <p className="max-w-[48ch] text-base leading-relaxed text-muted-foreground">
            Confirmed reports become patterns, patterns become campaigns, and campaigns
            feed straight back into the scanner. Closer to a threat desk than a feed —
            evidence attached, claims verified, noise removed.
          </p>
        </Reveal>
      </div>

      <div className="mt-16 grid gap-3 md:grid-cols-3">
        {CAMPAIGNS.map(([title, meta, trend], index) => (
          <Reveal key={title} delay={index * 0.05}>
            <GlassPanel className="flex h-full flex-col justify-between gap-8 p-7">
              <h3 className="font-display text-2xl leading-tight tracking-tight">{title}</h3>
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">{meta}</span>
                <span className="label-mono text-signal">{trend}</span>
              </div>
            </GlassPanel>
          </Reveal>
        ))}
      </div>

    </Section>
  );
}
