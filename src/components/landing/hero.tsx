import { Eyebrow } from "@/components/primitives/surfaces";
import { Reveal } from "@/components/primitives/reveal";
import { AccountCta, DemoCta, SignInLink } from "@/components/landing/account-cta";

/**
 * Answers: why should I trust ShieldOne?
 * Headline words sit on both sides of the organism so type and depth interleave.
 */
export function Hero() {
  return (
    <header className="relative flex min-h-[100svh] flex-col justify-between px-6 pt-8 pb-28 md:px-10 lg:px-16">
      <div className="flex items-start justify-between gap-4">
        <span className="font-display text-lg tracking-tight">
          Shield<span className="text-signal">One</span>
        </span>
        <div className="flex items-center gap-2 sm:gap-3">
          <SignInLink className="hidden rounded-pill px-4 py-2 font-mono text-[0.6875rem] uppercase tracking-[0.14em] text-muted-foreground transition-colors duration-300 hover:text-foreground sm:block" />
          <DemoCta size="sm" />
          <AccountCta size="sm" dot />
        </div>
      </div>

      <div className="mx-auto w-full max-w-[86rem]">
        <Reveal>
          <Eyebrow className="mb-8">Digital safety intelligence</Eyebrow>
        </Reveal>

        <h1 className="display-xl max-w-[16ch] text-balance">
          <Reveal>
            <span className="block">Know what</span>
          </Reveal>
          <Reveal delay={0.08}>
            <span className="block">
              to <span className="text-signal">trust</span>
            </span>
          </Reveal>
          <Reveal delay={0.16}>
            <span className="block text-muted-foreground">before you tap.</span>
          </Reveal>
        </h1>

        <Reveal delay={0.24}>
          <div className="mt-12 flex max-w-xl flex-col gap-8 md:flex-row md:items-end md:justify-between">
            <p className="text-base leading-relaxed text-muted-foreground">
              ShieldOne reads the message, the link, the QR, the screenshot — then
              shows you the exact signals behind its verdict. Not a score. A reason.
            </p>
          </div>
        </Reveal>
      </div>

      <Reveal delay={0.3}>
        <p className="label-mono">Scroll to see how it thinks</p>
      </Reveal>
    </header>
  );
}
