import { Section } from "@/components/primitives/section";
import { Eyebrow } from "@/components/primitives/surfaces";
import { Reveal } from "@/components/primitives/reveal";

const STAGES = [
  ["Normalize", "Strip formatting, unify encodings, keep the original for evidence."],
  ["Read", "OCR for screenshots and QR payloads; transcripts for voice."],
  ["Language", "Detect language and register before anything is judged."],
  ["Indicators", "Urgency, authority, fear, greed, relationship pressure."],
  ["Rules", "Deterministic checks: shortened links, lookalike domains, OTP asks."],
  ["Entities", "Brands, banks, handles, payment IDs, amounts, deadlines."],
  ["Community", "Compare against verified reports from people like you."],
  ["Reasoning", "Gemini weighs the evidence and writes the explanation."],
  ["Confidence", "Stated with its basis — and its limits."],
  ["Recommendation", "One clear next action, always reversible."],
];

/** Answers: why is it dangerous, and how did you decide? */
export function Reasoning() {
  return (
    <Section id="reasoning">
      <Reveal>
        <Eyebrow className="mb-8">How ShieldOne thinks</Eyebrow>
      </Reveal>
      <Reveal delay={0.05}>
        <h2 className="display-lg max-w-[18ch] text-balance">
          Ten steps between a message and a verdict.
        </h2>
      </Reveal>

      <ol className="mt-20 grid gap-x-10 gap-y-0 md:grid-cols-2">
        {STAGES.map(([title, body], index) => (
          <Reveal key={title} delay={(index % 2) * 0.05}>
            <li className="flex gap-6 border-t border-border py-7">
              <span className="label-mono pt-1 text-signal">
                {String(index + 1).padStart(2, "0")}
              </span>
              <div>
                <h3 className="font-display text-xl tracking-tight">{title}</h3>
                <p className="mt-2 max-w-[46ch] text-sm leading-relaxed text-muted-foreground">
                  {body}
                </p>
              </div>
            </li>
          </Reveal>
        ))}
      </ol>
    </Section>
  );
}
