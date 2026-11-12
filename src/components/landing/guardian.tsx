import { Section } from "@/components/primitives/section";
import { Eyebrow } from "@/components/primitives/surfaces";
import { Reveal } from "@/components/primitives/reveal";

const PROMISES = [
  {
    title: "It never says only a number",
    body: "Every verdict carries the signals it was built from, the evidence in your own text, and what to do next.",
  },
  {
    title: "It admits what it doesn't know",
    body: "Known, likely, possible, unknown. When confidence is thin, ShieldOne says so and recommends caution instead of certainty.",
  },
  {
    title: "It leaves you sharper",
    body: "Each scan is a short lesson in manipulation, so the next attempt fails before it reaches us.",
  },
];

/** Answers: what kind of intelligence is this? */
export function Guardian() {
  return (
    <Section id="guardian">
      <div className="grid gap-16 lg:grid-cols-[0.85fr_1.15fr] lg:gap-24">
        <div>
          <Reveal>
            <Eyebrow className="mb-8">The guardian</Eyebrow>
          </Reveal>
          <Reveal delay={0.06}>
            <h2 className="display-lg text-balance">
              Not an antivirus.
              <span className="block text-signal">A second opinion.</span>
            </h2>
          </Reveal>
        </div>

        <ul className="space-y-px overflow-hidden rounded-2xl border border-border">
          {PROMISES.map((promise, index) => (
            <Reveal key={promise.title} delay={index * 0.07}>
              <li className="glass rounded-none p-8 md:p-10">
                <div className="flex items-baseline gap-6">
                  <span className="label-mono text-signal">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h3 className="display-md">{promise.title}</h3>
                    <p className="mt-4 max-w-[52ch] text-base leading-relaxed text-muted-foreground">
                      {promise.body}
                    </p>
                  </div>
                </div>
              </li>
            </Reveal>
          ))}
        </ul>
      </div>
    </Section>
  );
}
