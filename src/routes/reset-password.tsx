import { useEffect, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { sendPasswordResetEmail, confirmPasswordReset, verifyPasswordResetCode } from "firebase/auth";
import { auth } from "@/lib/firebase/client";
import { friendlyAuthError } from "@/lib/auth/errors";
import { Action } from "@/components/primitives/action";
import { Eyebrow } from "@/components/primitives/surfaces";
import { Reveal } from "@/components/primitives/reveal";
import { AuthInput, AuthLabel, AuthFieldError, AuthErrorCard } from "@/components/auth/auth-fields";
import { ShieldGlow } from "@/components/three/shield-glow";
import { MailCheck } from "lucide-react";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Reset password — ShieldOne" },
      { name: "description", content: "Reset your ShieldOne account password." },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const [email, setEmail] = useState("");
  const [fieldError, setFieldError] = useState("");
  const [error, setError] = useState<ReturnType<typeof friendlyAuthError> | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  
  // Firebase sends an oobCode in the query string for password resets
  const [oobCode, setOobCode] = useState<string | null>(null);
  const [recovery, setRecovery] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const code = params.get("oobCode");
    const mode = params.get("mode");
    
    if (code && mode === "resetPassword") {
      setOobCode(code);
      setRecovery(true);
      
      // Optionally verify the code immediately
      verifyPasswordResetCode(auth, code).catch((err) => {
        setError(friendlyAuthError(err));
      });
    }
  }, []);

  function validate(): boolean {
    if (!email.trim()) {
      setFieldError("Enter your email address.");
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setFieldError("Enter a valid email address.");
      return false;
    }
    setFieldError("");
    return true;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!validate()) return;
    setSubmitting(true);

    try {
      await sendPasswordResetEmail(auth, email.trim(), {
        url: `${window.location.origin}/reset-password`,
      });
      setSent(true);
    } catch (err: any) {
      setError(friendlyAuthError(err));
    }
    setSubmitting(false);
  }

  return (
    <main className="grain relative flex min-h-[100svh] flex-col overflow-hidden bg-deep">
      <ShieldGlow count={800} />
      <div className="relative z-10 flex flex-1 items-center justify-center px-6 py-16">
        <div className="w-full max-w-md">
          <Link to="/" className="mb-12 flex items-center justify-center gap-2">
            <span className="font-display text-2xl tracking-tight">
              Shield<span className="text-signal">One</span>
            </span>
          </Link>

          <div className="glass rounded-2xl p-8 md:p-10">
            {recovery && oobCode ? (
              <NewPasswordForm oobCode={oobCode} />
            ) : sent ? (
              <Reveal>
                <div className="flex flex-col items-center gap-6 text-center">
                  <div className="flex size-16 items-center justify-center rounded-full bg-safe/15">
                    <MailCheck className="size-8 text-safe" aria-hidden />
                  </div>
                  <h1 className="display-md text-balance">
                    If an account exists for that email, a reset link has been sent.
                  </h1>
                  <p className="max-w-[44ch] text-sm leading-relaxed text-muted-foreground">
                    Check your inbox (and spam folder) for the link. It will expire after a
                    short time for your security.
                  </p>
                  <Link
                    to="/auth"
                    className="text-sm text-signal underline-offset-4 hover:underline"
                  >
                    Back to sign in
                  </Link>
                </div>
              </Reveal>
            ) : (
              <>
                <Reveal>
                  <Eyebrow className="mb-6 justify-center">Reset password</Eyebrow>
                </Reveal>
                <h1 className="display-md mb-3 text-center text-balance">
                  Forgot your password?
                </h1>
                <p className="mb-8 text-center text-sm leading-relaxed text-muted-foreground">
                  Enter your email and we will send you a link to set a new one.
                </p>
                <form onSubmit={handleSubmit} className="flex flex-col gap-6" noValidate>
                  {error && <AuthErrorCard {...error} />}
                  <div>
                    <AuthLabel htmlFor="reset-email">Email</AuthLabel>
                    <AuthInput
                      id="reset-email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      disabled={submitting}
                      placeholder="you@example.com"
                      aria-invalid={!!fieldError}
                    />
                    <AuthFieldError>{fieldError}</AuthFieldError>
                  </div>
                  <Action
                    type="submit"
                    size="lg"
                    disabled={submitting}
                    className="w-full justify-center"
                  >
                    {submitting ? "Sending…" : "Send reset link"}
                  </Action>
                </form>
                <Link
                  to="/auth"
                  className="mt-6 block text-center text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                >
                  Back to sign in
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

function NewPasswordForm({ oobCode }: { oobCode: string }) {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [fieldError, setFieldError] = useState("");
  const [error, setError] = useState<ReturnType<typeof friendlyAuthError> | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (password.length < 8) {
      setFieldError("Use at least 8 characters.");
      return;
    }
    if (password !== confirm) {
      setFieldError("Both passwords must match.");
      return;
    }
    setFieldError("");
    setSubmitting(true);

    try {
      await confirmPasswordReset(auth, oobCode, password);
      setDone(true);
      setTimeout(() => navigate({ to: "/auth", replace: true }), 1500);
    } catch (err: any) {
      setError(friendlyAuthError(err));
    }
    setSubmitting(false);
  }

  if (done) {
    return (
      <Reveal>
        <div className="flex flex-col items-center gap-6 text-center">
          <div className="flex size-16 items-center justify-center rounded-full bg-safe/15">
            <MailCheck className="size-8 text-safe" aria-hidden />
          </div>
          <h1 className="display-md text-balance">Your password has been updated.</h1>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Your account is secure. Taking you to the sign in page…
          </p>
        </div>
      </Reveal>
    );
  }

  return (
    <>
      <Reveal>
        <Eyebrow className="mb-6 justify-center">Choose a new password</Eyebrow>
      </Reveal>
      <h1 className="display-md mb-3 text-center text-balance">Set a new password</h1>
      <p className="mb-8 text-center text-sm leading-relaxed text-muted-foreground">
        Pick a password you have not used before.
      </p>
      <form onSubmit={handleSubmit} className="flex flex-col gap-6" noValidate>
        {error && <AuthErrorCard {...error} />}
        <div>
          <AuthLabel htmlFor="new-password">New password</AuthLabel>
          <AuthInput
            id="new-password"
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={submitting}
            placeholder="At least 8 characters"
            aria-invalid={!!fieldError}
          />
        </div>
        <div>
          <AuthLabel htmlFor="confirm-password">Confirm password</AuthLabel>
          <AuthInput
            id="confirm-password"
            type="password"
            autoComplete="new-password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            disabled={submitting}
            placeholder="Repeat your new password"
            aria-invalid={!!fieldError}
          />
          <AuthFieldError>{fieldError}</AuthFieldError>
        </div>
        <Action type="submit" size="lg" disabled={submitting} className="w-full justify-center">
          {submitting ? "Saving…" : "Update password"}
        </Action>
      </form>
    </>
  );
}
