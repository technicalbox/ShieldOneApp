import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/primitives/reveal";
import { Eyebrow } from "@/components/primitives/surfaces";
import { Action } from "@/components/primitives/action";
import { ShieldGlow } from "@/components/three/shield-glow";
import { PipelineView } from "@/components/scanner/pipeline-view";
import { ScanResult } from "@/components/scanner/scan-result";
import { DEMO_CASES } from "@/lib/scan/demo-cases";
import { cn } from "@/lib/utils";
import type { StageTrace } from "@/lib/scan/types";

const TITLE = "See ShieldOne read a real scam — Demo";
const DESCRIPTION =
  "Walk through four real scam messages and see the exact evidence, reasoning and recommendation ShieldOne produced for each one. No sign-in needed.";

export const Route = createFileRoute("/demo")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DemoPage,
});

function tracesFor(stages: StageTrace[]): Record<string, StageTrace> {
  return Object.fromEntries(stages.map((s) => [s.id, s]));
}

function DemoPage() {
  const [slug, setSlug] = useState(DEMO_CASES[0]!.slug);
  const active = DEMO_CASES.find((c) => c.slug === slug) ?? DEMO_CASES[0]!;

  return (
    <main className="grain relative min-h-[100svh] overflow-hidden bg-deep">
      <ShieldGlow count={480} className="opacity-30" />

      <div className="relative z-10 mx-auto w-full max-w-[86rem] px-6 py-12 md:px-10 md:py-16">
        <Reveal>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <Link to="/" className="font-display text-lg tracking-tight">
              Shield<span className="text-signal">One</span>
            </Link>
            <div className="flex items-center gap-3">
              <Action variant="ghost" size="sm" asChild>
                <Link to="/auth" search={{ redirect: "/dashboard" }}>
                  Sign in
                </Link>
              </Action>
              <Action variant="glass" size="sm" dot asChild>
                <Link to="/auth" search={{ redirect: "/scan" }}>
                  Scan my own message
                </Link>
              </Action>
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.05}>
          <Eyebrow className="mb-4 mt-12">Demo · real captured results</Eyebrow>
          <h1 className="max-w-[24ch] font-display text-4xl font-medium leading-[1.05] tracking-tight text-foreground md:text-6xl">
            Watch it explain itself.
          </h1>
          <p className="mt-5 max-w-[62ch] text-[0.9375rem] leading-relaxed text-muted-foreground md:text-base">
            These are four scams ShieldOne has already analysed, shown exactly as the
            scanner shows them — the pipeline it ran, the fragments that changed its mind,
            and the things it honestly could not confirm.
          </p>
        </Reveal>

        <Reveal delay={0.1}>
          <div
            role="tablist"
            aria-label="Demo cases"
            className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
          >
            {DEMO_CASES.map((c) => (
              <button
                key={c.slug}
                role="tab"
                type="button"
                aria-selected={c.slug === slug}
                onClick={() => setSlug(c.slug)}
                className={cn(
                  "rounded-xl border p-4 text-left transition-all duration-300",
                  c.slug === slug
                    ? "border-signal/40 bg-signal/10"
                    : "border-hairline bg-surface/30 hover:-translate-y-0.5 hover:border-signal/25",
                )}
              >
                <p
                  className={cn(
                    "text-sm font-medium",
                    c.slug === slug ? "text-signal" : "text-foreground",
                  )}
                >
                  {c.label}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  {c.blurb}
                </p>
              </button>
            ))}
          </div>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-5">
          <div className="flex flex-col gap-6 lg:col-span-2">
            <section aria-label="Submitted content" className="glass rounded-2xl p-6 md:p-8">
              <p className="label-mono">What was submitted</p>
              <p className="mt-4 whitespace-pre-wrap rounded-xl bg-surface/60 p-5 text-[0.9375rem] leading-relaxed text-foreground/90">
                {active.report.inputText}
              </p>
              <p className="mt-4 font-mono text-[0.625rem] uppercase tracking-[0.14em] text-muted-foreground/70">
                Input type · {active.report.inputType}
              </p>
            </section>

            <PipelineView traces={tracesFor(active.report.stages)} running={false} />

            <section className="glass rounded-2xl p-6 md:p-8">
              <p className="label-mono">Your turn</p>
              <h2 className="mt-2 font-display text-xl font-medium tracking-tight text-foreground">
                Analyse my own message
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Create an account and the scanner runs on whatever you paste — text, links,
                screenshots or QR codes — and keeps the result in your history.
              </p>
              <Action variant="signal" size="md" dot asChild className="mt-5 w-full justify-center">
                <Link to="/auth" search={{ redirect: "/scan" }}>
                  Analyse my own message
                  <ArrowRight className="size-4" aria-hidden />
                </Link>
              </Action>
            </section>
          </div>

          <div className="lg:col-span-3">
            <ScanResult key={active.slug} report={active.report} />
          </div>
        </div>
      </div>
    </main>
  );
}
