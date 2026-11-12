import { Section } from "@/components/primitives/section";
import { Eyebrow } from "@/components/primitives/surfaces";
import { Reveal } from "@/components/primitives/reveal";

type Account = {
  quote: string;
  name: string;
  context: string;
  outcome: string;
};

const ACCOUNTS: Account[] = [
  {
    quote:
      "The message looked exactly like my bank. ShieldOne showed me the domain was registered nine days ago, and I stopped before entering anything.",
    name: "Ananya R.",
    context: "Teacher, Pune",
    outcome: "Phishing avoided",
  },
  {
    quote:
      "It told me the QR code was a collect request, not a payment. I had never been taught the difference — that one sentence saved ₹18,000.",
    name: "Vikram S.",
    context: "Shop owner, Jaipur",
    outcome: "UPI fraud stopped",
  },
  {
    quote:
      "What I trust is that it admits when it is unsure. It said low confidence, explained why, and told me to call the company directly.",
    name: "Meera J.",
    context: "Retired, Kochi",
    outcome: "Caution recommended",
  },
];

/** Answers: has this actually helped anyone like me? */
export function People() {
  return (
    <Section id="people">
      <Reveal>
        <Eyebrow className="mb-8">Real people</Eyebrow>
      </Reveal>

      <Reveal>
        <h2 className="display-lg max-w-[18ch] text-balance">
          The moment before the mistake is the whole product.
        </h2>
      </Reveal>

      <div className="mt-16 grid gap-3 md:grid-cols-3">
        {ACCOUNTS.map((account, index) => (
          <Reveal key={account.name} delay={index * 0.06}>
            <figure className="flex h-full flex-col justify-between gap-10 border-t border-border pt-8">
              <blockquote className="font-display text-xl leading-snug tracking-tight text-balance">
                &ldquo;{account.quote}&rdquo;
              </blockquote>
              <figcaption className="flex flex-col gap-1">
                <span className="text-sm text-foreground">{account.name}</span>
                <span className="text-xs text-muted-foreground">{account.context}</span>
                <span className="label-mono mt-3 text-signal">{account.outcome}</span>
              </figcaption>
            </figure>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
