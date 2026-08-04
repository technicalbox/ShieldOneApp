import { Link } from "@tanstack/react-router";
import { Reveal } from "@/components/primitives/reveal";
import { useSafetySummary } from "@/lib/dashboard/queries";

/** Personalized greeting plus an honest one-line state. */
export function WelcomeSection({
  displayName,
  loading,
}: {
  displayName: string;
  loading: boolean;
}) {
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const { summary } = useSafetySummary();
  const total = summary?.total ?? 0;

  return (
    <Reveal delay={0.05}>
      <div>
        <h1 className="display-md text-balance">
          {loading ? (
            "Welcome to ShieldOne"
          ) : (
            <>
              {greeting}, <span className="text-signal">{displayName}</span>
            </>
          )}
        </h1>
        {total > 0 ? (
          <p className="mt-3 max-w-[52ch] text-sm leading-relaxed text-muted-foreground">
            You have run {total} {total === 1 ? "scan" : "scans"}. Everything below is built
            from those results —{" "}
            <Link to="/history" className="text-signal hover:text-signal-dim">
              see the full history
            </Link>
            .
          </p>
        ) : (
          <p className="mt-3 max-w-[56ch] text-sm leading-relaxed text-muted-foreground">
            You haven't scanned anything yet. Start with something you're unsure about, or{" "}
            <Link to="/demo" className="text-signal hover:text-signal-dim">
              see how ShieldOne works
            </Link>{" "}
            on four real scams first.
          </p>
        )}
      </div>
    </Reveal>
  );
}
