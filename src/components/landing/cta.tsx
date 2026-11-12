import { Section } from "@/components/primitives/section";
import { Reveal } from "@/components/primitives/reveal";
import { AccountCta, DemoCta } from "@/components/landing/account-cta";

/** Answers: what do I do next? One decision, nothing competing with it. */
export function FinalCta() {
  return (
    <Section id="start" className="pb-16 md:pb-24">
      <Reveal>
        <div className="flex flex-col items-start gap-10 border-t border-border pt-16 md:flex-row md:items-end md:justify-between">
          <div className="flex flex-col gap-6">
            <h2 className="display-lg max-w-[16ch] text-balance">
              Check something before you trust it.
            </h2>
            <p className="max-w-[44ch] text-sm leading-relaxed text-muted-foreground">
              Paste the message you are unsure about. You will get a verdict, the
              signals behind it, and an honest confidence — in a few seconds.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <DemoCta size="lg" />
            <AccountCta size="lg" dot />
          </div>
        </div>
      </Reveal>
    </Section>
  );
}
