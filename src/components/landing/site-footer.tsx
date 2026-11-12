import { Link } from "@tanstack/react-router";
import { SignInLink } from "@/components/landing/account-cta";

export function SiteFooter() {
  return (
    <footer className="relative px-6 pb-32 pt-16 md:px-10 lg:px-16">
      <div className="mx-auto flex w-full max-w-[86rem] flex-col gap-8 border-t border-border pt-10">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <span className="font-display text-lg tracking-tight">
            Shield<span className="text-signal">One</span>
          </span>
          <nav
            aria-label="Footer"
            className="flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-[0.6875rem] uppercase tracking-[0.14em] text-muted-foreground"
          >
            <Link to="/demo" className="transition-colors duration-300 hover:text-foreground">
              Try the scanner
            </Link>
            <Link
              to="/auth"
              search={{ mode: "signup", redirect: undefined }}
              className="transition-colors duration-300 hover:text-foreground"
            >
              Create account
            </Link>
            <SignInLink className="transition-colors duration-300 hover:text-foreground" />
          </nav>
        </div>
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <p className="max-w-[46ch] text-sm text-muted-foreground">
            ShieldOne gives guidance, not guarantees. When confidence is low, we say so —
            and always recommend the cautious path.
          </p>
          <p className="label-mono">© {new Date().getFullYear()}</p>
        </div>
      </div>
    </footer>
  );
}
