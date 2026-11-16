import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { Button, Field, PageHead, TopBar } from "@/mobile/components/kit";
import { login } from "@/mobile/lib/store";
import { useT } from "@/mobile/lib/i18n";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [{ title: "Login — ShieldOne" }, { name: "description", content: "Sign in to ShieldOne." }, { property: "og:title", content: "Login — ShieldOne" }, { property: "og:description", content: "Sign in to continue protecting your digital life." }] }),
  component: Login,
});

export function PassToggle({ show, set }: { show: boolean; set: (v: boolean) => void }) {
  return <button type="button" aria-label={show ? "Hide password" : "Show password"} onClick={() => set(!show)} className="press -mr-2 grid size-10 place-items-center rounded-full text-muted-foreground">{show ? <EyeOff className="size-5" /> : <Eye className="size-5" />}</button>;
}

function Login() {
  const t = useT();
  const nav = useNavigate();
  const [id, setId] = useState(""); const [pw, setPw] = useState("");
  const [show, setShow] = useState(false); const [remember, setRemember] = useState(true);
  const [err, setErr] = useState<{ id?: string; password?: string }>({}); const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const n: typeof err = {};
    if (!id.trim()) n.id = "Enter your email or mobile number.";
    if (!pw) n.password = "Enter your password.";
    setErr(n); if (Object.keys(n).length) return;
    setBusy(true);
    const r = await login(id, pw, remember);
    setBusy(false);
    if ("error" in r && r.error) setErr({ [r.field!]: r.error }); else nav({ to: "/home", replace: true });
  }
  return (
    <form onSubmit={submit} noValidate className="flex min-h-screen flex-col px-5 pb-6">
      <TopBar right={<Link to="/diag" className="text-xs font-semibold px-2.5 py-1 rounded-full bg-secondary text-foreground">Diag</Link>} />
      <PageHead title={t("Welcome Back")} desc="Sign in to continue protecting your digital life." />
      <div className="space-y-4">
        <Field label="Email or mobile number" name="id" autoComplete="username" inputMode="email" placeholder="you@example.com" value={id} onChange={(e) => setId(e.target.value)} error={err.id} />
        <Field label="Password" name="password" type={show ? "text" : "password"} autoComplete="current-password" placeholder="Your password" value={pw} onChange={(e) => setPw(e.target.value)} error={err.password} right={<PassToggle show={show} set={setShow} />} />
        <div className="flex items-center justify-between">
          <label className="flex min-h-11 items-center gap-2 text-sm font-medium"><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="size-5 accent-primary" />Remember me</label>
          <Link to="/forgot" className="text-sm font-semibold text-primary">Forgot Password?</Link>
        </div>
      </div>
      <div className="mt-auto space-y-4 pt-8">
        <Button type="submit" loading={busy} className="w-full">{t("Login")}</Button>
        <p className="text-center text-sm text-muted-foreground">Don't have an account? <Link to="/signup" className="font-semibold text-primary">{t("Sign Up")}</Link></p>
      </div>
    </form>
  );
}
