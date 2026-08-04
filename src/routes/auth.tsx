import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { lovable } from "@/integrations/lovable/index";
import { supabase } from "@/lib/supabase/client";
import { friendlyAuthError } from "@/lib/auth/errors";
import { Action } from "@/components/primitives/action";
import { Eyebrow } from "@/components/primitives/surfaces";
import { Reveal } from "@/components/primitives/reveal";
import { AuthInput, AuthLabel, AuthFieldError, AuthErrorCard } from "@/components/auth/auth-fields";
import { ShieldGlow } from "@/components/three/shield-glow";
import { ShieldCheck, MailCheck } from "lucide-react";
import { createFileRoute, redirect } from "@tanstack/react-router";
import { isSupabaseConfigured } from "@/lib/supabase/client";

const SAFE_REDIRECT = /^\/[A-Za-z0-9\-._~/]*$/;

function safeRedirect(value: unknown): string | undefined {
  if (typeof value !== "string" || !value) return undefined;
  if (value.startsWith("//") || !SAFE_REDIRECT.test(value)) return undefined;
  if (value === "/auth") return undefined;
  return value;
}

export const Route = createFileRoute("/auth")({
  ssr: false,
  validateSearch: (search: Record<string, unknown>) => ({
    redirect: safeRedirect(search["redirect"]),
    mode: search["mode"] === "signup" ? ("signup" as const) : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Sign in — ShieldOne" },
      { name: "description", content: "Sign in or create your ShieldOne account." },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  beforeLoad: async ({ search }) => {
    if (!isSupabaseConfigured()) return;
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (session) {
      throw redirect({ to: search.redirect ?? "/dashboard", replace: true });
    }
  },
  component: AuthPage,
});

type Mode = "login" | "signup";

function AuthPage() {
  const { mode: initialMode } = Route.useSearch();
  const [mode, setMode] = useState<Mode>(initialMode === "signup" ? "signup" : "login");

  return (
    <main className="grain relative flex min-h-[100svh] flex-col overflow-hidden bg-deep">
      <ShieldGlow count={1000} />
      <div className="relative z-10 flex flex-1 items-center justify-center px-6 py-16">
        <div className="w-full max-w-md">
          <Link to="/" className="mb-12 flex items-center justify-center gap-2">
            <span className="font-display text-2xl tracking-tight">
              Shield<span className="text-signal">One</span>
            </span>
          </Link>

          <div className="glass rounded-2xl p-8 md:p-10">
            <Reveal>
              <Eyebrow className="mb-6 justify-center">
                {mode === "login" ? "Welcome back" : "Create your account"}
              </Eyebrow>
            </Reveal>

            <div className="mb-8 flex gap-1 rounded-pill border border-border p-1">
              <button
                onClick={() => setMode("login")}
                aria-pressed={mode === "login"}
                className={`flex-1 rounded-pill py-2.5 text-sm font-medium transition-all duration-300 ${
                  mode === "login"
                    ? "bg-signal/15 text-signal"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Sign in
              </button>
              <button
                onClick={() => setMode("signup")}
                aria-pressed={mode === "signup"}
                className={`flex-1 rounded-pill py-2.5 text-sm font-medium transition-all duration-300 ${
                  mode === "signup"
                    ? "bg-signal/15 text-signal"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Sign up
              </button>
            </div>

            <AuthForm key={mode} mode={mode} />
          </div>
        </div>
      </div>
    </main>
  );
}

function AuthForm({ mode }: { mode: Mode }) {
  const navigate = useNavigate();
  const { redirect: redirectTo } = Route.useSearch();
  const destination = redirectTo ?? "/dashboard";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<ReturnType<typeof friendlyAuthError> | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [signupComplete, setSignupComplete] = useState(false);
  const [googlePending, setGooglePending] = useState(false);

  async function handleGoogle() {
    setError(null);
    setGooglePending(true);
    if (redirectTo) {
      try {
        window.sessionStorage.setItem("shieldone:redirect", redirectTo);
      } catch {
        /* storage unavailable — fall back to the dashboard */
      }
    }
    const result = await lovable.auth.signInWithOAuth("google", {
      redirect_uri: window.location.origin,
    });
    if (result.error) {
      setError(friendlyAuthError(result.error as { message?: string }));
      setGooglePending(false);
      return;
    }
    if (result.redirected) return;
    navigate({ to: destination, replace: true });
  }


  function validate(): boolean {
    const errors: Record<string, string> = {};
    if (!email.trim()) errors["email"] = "Enter your email address.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      errors["email"] = "Enter a valid email address.";
    if (!password) errors["password"] = "Enter your password.";
    else if (password.length < 8) errors["password"] = "Use at least 8 characters.";
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!validate()) return;
    setSubmitting(true);

    try {
      if (mode === "signup") {
        const { error: signUpError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { emailRedirectTo: `${window.location.origin}/auth` },
        });
        if (signUpError) {
          setError(friendlyAuthError(signUpError));
          setSubmitting(false);
          return;
        }
        setSignupComplete(true);
        setSubmitting(false);
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (signInError) {
          setError(friendlyAuthError(signInError));
          setSubmitting(false);
          return;
        }
        navigate({ to: "/dashboard", replace: true });
      }
    } catch {
      setError(friendlyAuthError(null));
      setSubmitting(false);
    }
  }

  if (signupComplete) {
    return (
      <Reveal>
        <div className="flex flex-col items-center gap-6 text-center">
          <div className="flex size-16 items-center justify-center rounded-full bg-safe/15">
            <ShieldCheck className="size-8 text-safe" aria-hidden />
          </div>
          <h2 className="display-md max-w-[20ch] text-balance">
            Check your email to activate your ShieldOne account.
          </h2>
          <p className="max-w-[44ch] text-sm leading-relaxed text-muted-foreground">
            We sent a confirmation link to{" "}
            <span className="text-foreground">{email}</span>. Click the link to activate
            your account, then sign in.
          </p>
          <button
            onClick={() => {
              setSignupComplete(false);
              setEmail("");
              setPassword("");
            }}
            className="text-sm text-signal underline-offset-4 hover:underline"
          >
            Back to sign in
          </button>
        </div>
      </Reveal>
    );
  }

  return (
    <Reveal>
      <form onSubmit={handleSubmit} className="flex flex-col gap-6" noValidate>
        {error && <AuthErrorCard {...error} />}

        <div>
          <AuthLabel htmlFor="email">Email</AuthLabel>
          <AuthInput
            id="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={submitting}
            placeholder="you@example.com"
            aria-invalid={!!fieldErrors["email"]}
          />
          <AuthFieldError>{fieldErrors["email"]}</AuthFieldError>
        </div>

        <div>
          <AuthLabel htmlFor="password">Password</AuthLabel>
          <AuthInput
            id="password"
            type="password"
            autoComplete={mode === "signup" ? "new-password" : "current-password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={submitting}
            placeholder={mode === "signup" ? "At least 8 characters" : "Your password"}
            aria-invalid={!!fieldErrors["password"]}
          />
          <AuthFieldError>{fieldErrors["password"]}</AuthFieldError>
        </div>

        <Action type="submit" size="lg" disabled={submitting} className="w-full justify-center">
          {submitting ? "Please wait…" : mode === "signup" ? "Create account" : "Sign in"}
        </Action>

        <div className="flex items-center gap-4" aria-hidden>
          <span className="h-px flex-1 bg-border" />
          <span className="text-[0.7rem] uppercase tracking-[0.2em] text-muted-foreground">or</span>
          <span className="h-px flex-1 bg-border" />
        </div>

        <button
          type="button"
          onClick={handleGoogle}
          disabled={googlePending || submitting}
          className="flex w-full items-center justify-center gap-3 rounded-pill border border-border px-5 py-3 text-sm font-medium transition-colors hover:bg-foreground/5 disabled:opacity-60"
        >
          <svg viewBox="0 0 24 24" className="size-4" aria-hidden>
            <path
              fill="#4285F4"
              d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5a5.6 5.6 0 0 1-2.4 3.7v3h3.9c2.3-2.1 3.5-5.2 3.5-8.9Z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.2 0 5.9-1.1 7.9-2.9l-3.9-3c-1.1.7-2.4 1.2-4 1.2-3.1 0-5.7-2.1-6.6-4.9H1.4v3.1A12 12 0 0 0 12 24Z"
            />
            <path fill="#FBBC05" d="M5.4 14.4a7.2 7.2 0 0 1 0-4.6V6.7H1.4a12 12 0 0 0 0 10.8l4-3.1Z" />
            <path
              fill="#EA4335"
              d="M12 4.8c1.8 0 3.3.6 4.5 1.8l3.4-3.4A12 12 0 0 0 1.4 6.7l4 3.1C6.3 6.9 8.9 4.8 12 4.8Z"
            />
          </svg>
          {googlePending ? "Connecting to Google…" : "Continue with Google"}
        </button>


        {mode === "login" && (
          <Link
            to="/reset-password"
            className="text-center text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          >
            Forgot your password?
          </Link>
        )}
      </form>
    </Reveal>
  );
}
