import { Section } from "@/components/primitives/section";
import { Eyebrow, GlassPanel } from "@/components/primitives/surfaces";
import { Reveal } from "@/components/primitives/reveal";

type Surface = {
  index: string;
  title: string;
  question: string;
  body: string;
};

const SURFACES: Surface[] = [
  {
    index: "01",
    title: "Scanner",
    question: "Is this safe?",
    body: "Paste a message, a link, a screenshot or a QR code. One verdict, the signals behind it, and the next action — never a bare score.",
  },
  {
    index: "02",
    title: "Explanation",
    question: "Why is it dangerous?",
    body: "Evidence is highlighted over your own content, so the reasoning is visible where the risk actually lives.",
  },
  {
    index: "03",
    title: "Intelligence",
    question: "What is happening now?",
    body: "Verified reports, confirmed patterns and live campaigns — with the noise of a social feed deliberately removed.",
  },
  {
    index: "04",
    title: "Learn",
    question: "How do I avoid the next one?",
    body: "Short lessons drawn from the scams actually circulating this week, not generic security theory.",
  },
  {
    index: "05",
    title: "Mission control",
    question: "How safe am I?",
    body: "What changed, what needs review, what needs attention today. A calm briefing, not an analytics dashboard.",
  },
  {
    index: "06",
    title: "Confidence",
    question: "Can I trust the answer?",
    body: "Every verdict states its confidence and the basis for it. When ShieldOne is unsure, it says so and recommends caution.",
  },
];

/** Answers: what is the whole system, and what does each part do for me? */
export function Platform() {
  return (
    <Section id="platform">
      <Reveal>
        <Eyebrow className="mb-8">The platform</Eyebrow>
      </Reveal>

      <div className="grid gap-14 lg:grid-cols-[1fr_1fr] lg:gap-24">
        <Reveal>
          <h2 className="display-lg max-w-[15ch] text-balance">
            One system. Six answers.
          </h2>
        </Reveal>
        <Reveal delay={0.08}>
          <p className="max-w-[48ch] text-base leading-relaxed text-muted-foreground">
            Each surface exists to answer exactly one question. Nothing here is a
            feature for its own sake — if a screen cannot name the doubt it removes,
            it does not ship.
          </p>
        </Reveal>
      </div>

      <div className="mt-16 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        {SURFACES.map((surface, index) => (
          <Reveal key={surface.title} delay={(index % 3) * 0.05}>
            <GlassPanel className="flex h-full flex-col gap-6 p-7 transition-colors duration-500 hover:border-signal/30">
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="font-display text-2xl leading-tight tracking-tight">
                  {surface.title}
                </h3>
                <span className="label-mono">{surface.index}</span>
              </div>
              <p className="text-sm text-signal">{surface.question}</p>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {surface.body}
              </p>
            </GlassPanel>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
