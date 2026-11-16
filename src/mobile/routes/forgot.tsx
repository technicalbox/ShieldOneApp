import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckCircle2, Mail, Send } from "lucide-react";
import { useState } from "react";
import { Button, Card, Field, PageHead, TopBar } from "@/mobile/components/kit";
import { mobileResetPassword } from "@/mobile/lib/auth-bridge";
import { useT } from "@/mobile/lib/i18n";

export const Route = createFileRoute("/forgot")({
  head: () => ({
    meta: [
      { title: "Password Recovery — ShieldOne" },
      { name: "description", content: "Recover access to your ShieldOne account." },
      { property: "og:title", content: "Password Recovery — ShieldOne" },
      { property: "og:description", content: "Recover access to your ShieldOne account." },
    ],
  }),
  component: Forgot,
});

function Forgot() {
  const t = useT();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim() || !email.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }
    setError("");
    setBusy(true);

    const res = await mobileResetPassword(email.trim());
    setBusy(false);

    if ("error" in res && res.error) {
      setError(res.error);
    } else {
      setSent(true);
    }
  }

  return (
    <div className="min-h-screen px-5 pb-6">
      <TopBar />
      <PageHead title="Password Recovery" desc="We'll send you a secure link to reset your password." />

      {sent ? (
        <div className="space-y-6">
          <Card className="border-success/30 bg-success/10 p-6 text-center">
            <div className="mx-auto mb-4 grid size-14 place-items-center rounded-2xl bg-success-soft text-success">
              <CheckCircle2 className="size-8" />
            </div>
            <h3 className="text-lg font-bold">Check your inbox</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              A password reset link has been sent to <strong className="text-foreground">{email}</strong>. Open the link to set a new password.
            </p>
          </Card>

          <Link
            to="/login"
            className="press flex h-14 items-center justify-center rounded-full bg-primary font-semibold text-primary-foreground shadow-float"
          >
            Return to Login
          </Link>
        </div>
      ) : (
        <form onSubmit={submit} noValidate className="space-y-6">
          <Card className="p-4">
            <Field
              label="Registered Email Address"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError("");
              }}
              error={error}
              left={<Mail className="size-5 text-muted-foreground" />}
            />
          </Card>

          <Button type="submit" loading={busy} className="w-full">
            <Send className="size-4" /> Send Reset Link
          </Button>

          <Link to="/login" className="flex h-12 items-center justify-center text-sm font-semibold text-primary">
            Back to login
          </Link>
        </form>
      )}
    </div>
  );
}
