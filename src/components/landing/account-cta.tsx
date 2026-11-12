import { Link } from "@tanstack/react-router";
import { Action } from "@/components/primitives/action";
import { useSessionState } from "@/lib/auth/use-session-state";

type Props = {
  size?: "sm" | "md" | "lg";
  variant?: "signal" | "glass" | "ghost";
  dot?: boolean;
  className?: string;
};

/**
 * Session-aware primary CTA for public pages.
 * Signed in → the dashboard. Signed out → create an account.
 * While the session is still unknown it points at /auth, which itself
 * bounces an already-signed-in visitor onward — never a dead end.
 */
export function AccountCta({ size = "md", variant = "signal", dot = false, className }: Props) {
  const session = useSessionState();

  if (session === "signed-in") {
    return (
      <Action size={size} variant={variant} dot={dot} className={className} asChild>
        <Link to="/dashboard">Open your dashboard</Link>
      </Action>
    );
  }

  return (
    <Action size={size} variant={variant} dot={dot} className={className} asChild>
      <Link to="/auth" search={{ mode: "signup", redirect: undefined }}>
        {session === "unknown" ? "Get started" : "Create your account"}
      </Link>
    </Action>
  );
}

/** Secondary CTA: the public demo scanner, no account needed. */
export function DemoCta({ size = "md", variant = "glass", dot = false, className }: Props) {
  return (
    <Action size={size} variant={variant} dot={dot} className={className} asChild>
      <Link to="/demo">Try ShieldOne</Link>
    </Action>
  );
}

/** Text sign-in link for headers and footers. */
export function SignInLink({ className }: { className?: string }) {
  const session = useSessionState();
  if (session === "signed-in") {
    return (
      <Link to="/dashboard" className={className}>
        Dashboard
      </Link>
    );
  }
  return (
    <Link to="/auth" search={{ mode: undefined, redirect: undefined }} className={className}>
      Sign in
    </Link>
  );
}
