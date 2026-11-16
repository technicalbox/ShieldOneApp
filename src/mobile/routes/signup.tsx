import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { Button, Field, PageHead, TopBar } from "@/mobile/components/kit";
import { register } from "@/mobile/lib/store";
import { useT } from "@/mobile/lib/i18n";
import { PassToggle } from "./login";

export const Route = createFileRoute("/signup")({
  head: () => ({ meta: [{ title: "Create Account — ShieldOne" }, { name: "description", content: "Join ShieldOne and take control of your digital safety." }, { property: "og:title", content: "Create your ShieldOne account" }, { property: "og:description", content: "Join ShieldOne and take control of your digital safety." }] }),
  component: Signup,
});

const schema = z.object({
  name: z.string().trim().min(2, "Enter your full name.").max(80),
  mobile: z.string().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number."),
  email: z.string().trim().email("Enter a valid email address.").max(255),
  password: z.string().min(8, "Use at least 8 characters.").max(72),
  confirm: z.string(),
}).refine((d) => d.password === d.confirm, { path: ["confirm"], message: "Passwords don't match." });

function Signup() {
  const t = useT(); const nav = useNavigate();
  const [f, setF] = useState({ name: "", mobile: "", email: "", password: "", confirm: "" });
  const [err, setErr] = useState<Record<string, string>>({});
  const [show, setShow] = useState(false); const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: k === "mobile" ? e.target.value.replace(/\D/g, "").slice(0, 10) : e.target.value });
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const r = schema.safeParse(f);
    if (!r.success) { setErr(Object.fromEntries(r.error.issues.map((i) => [i.path[0], i.message]))); return; }
    setErr({}); setBusy(true);
    const res = await register(f);
    setBusy(false);
    if ("error" in res && res.error) setErr({ email: res.error }); else nav({ to: "/home", replace: true });
  }
  return (
    <form onSubmit={submit} noValidate className="flex min-h-screen flex-col px-5 pb-6">
      <TopBar />
      <PageHead title={t("Create Your Account")} desc="Join ShieldOne and take control of your digital safety." />
      <div className="space-y-4">
        <Field label="Full name" name="name" autoComplete="name" value={f.name} onChange={set("name")} error={err.name} />
        <Field label="Mobile number" name="mobile" inputMode="numeric" autoComplete="tel" placeholder="10-digit number" value={f.mobile} onChange={set("mobile")} error={err.mobile} />
        <Field label="Email address" name="email" type="email" autoComplete="email" value={f.email} onChange={set("email")} error={err.email} />
        <Field label="Password" name="password" type={show ? "text" : "password"} autoComplete="new-password" placeholder="At least 8 characters" value={f.password} onChange={set("password")} error={err.password} right={<PassToggle show={show} set={setShow} />} />
        <Field label="Confirm password" name="confirm" type={show ? "text" : "password"} autoComplete="new-password" value={f.confirm} onChange={set("confirm")} error={err.confirm} />
      </div>
      <div className="mt-8 space-y-4">
        <Button type="submit" loading={busy} className="w-full">Create Account</Button>
        <p className="text-center text-sm text-muted-foreground">Already have an account? <Link to="/login" className="font-semibold text-primary">{t("Login")}</Link></p>
        <p className="text-center text-xs text-muted-foreground">Your account is stored securely on this phone only.</p>
      </div>
    </form>
  );
}
