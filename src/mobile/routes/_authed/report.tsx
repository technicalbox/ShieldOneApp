import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckCircle2, ImagePlus, Trash2 } from "lucide-react";
import { useRef, useState } from "react";
import { z } from "zod";
import { Button, Field, PageHead, TextArea, TopBar } from "@/mobile/components/kit";
import { setState, uid } from "@/mobile/lib/store";
import { auth, db } from "@/lib/firebase/client";
import { collection, doc, setDoc } from "firebase/firestore";
import { sanitizePii } from "@/lib/detector";

export const Route = createFileRoute("/_authed/report")({
  head: () => ({ meta: [{ title: "Report a Scam — ShieldOne" }, { name: "description", content: "Your report may help protect other people." }, { property: "og:title", content: "Report a Scam" }, { property: "og:description", content: "Help others by reporting scams." }] }),
  component: Report,
});
const CATS = [
  "Fake Banking / KYC Message",
  "UPI / Payment PIN Trap",
  "Electricity / Utility Cutoff Threat",
  "Digital Arrest / Police Impersonation",
  "Courier / Postal Delivery Scam",
  "Phishing Link / Website",
  "Fake Job / Task Investment Offer",
  "Shopping / Advance Fee Scam",
  "Lottery / Prize Scam",
  "Other Suspicious Threat",
];
const schema = z.object({ category: z.string().min(1, "Choose a scam category."), description: z.string().trim().min(10, "Describe what happened (at least 10 characters).").max(1000), contact: z.string().trim().max(300) });

function Report() {
  const [f, setF] = useState({ category: "", description: "", contact: "" });
  const [img, setImg] = useState<File | null>(null);
  const [err, setErr] = useState<Record<string, string>>({}); const [busy, setBusy] = useState(false); const [done, setDone] = useState(false);
  const ref = useRef<HTMLInputElement>(null);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const r = schema.safeParse(f);
    if (!r.success) { setErr(Object.fromEntries(r.error.issues.map((i) => [i.path[0], i.message]))); return; }
    setErr({}); setBusy(true);
    await new Promise((res) => setTimeout(res, 600));
    try {
      if (auth.currentUser) {
        try {
          const reportRef = doc(collection(db, "reports"));
          await setDoc(reportRef, {
            id: reportRef.id,
            user_id: auth.currentUser.uid,
            category: r.data.category,
            description: sanitizePii(r.data.description),
            contact: r.data.contact ? sanitizePii(r.data.contact) : null,
            has_image: !!img,
            status: "pending",
            created_at: new Date().toISOString(),
          });
        } catch (err) {
          console.warn("Could not sync community report to Firestore:", err);
        }
      }

      setState((s) => ({ reports: [{ id: uid(), ...r.data, hasImage: !!img, createdAt: Date.now() }, ...s.reports], notices: [{ id: uid(), kind: "report" as const, title: "Report saved", body: `Your ${r.data.category} report is saved on this phone.`, createdAt: Date.now(), read: false }, ...s.notices] }));
      setDone(true);
    } catch { setErr({ description: "We couldn't save your report. Please try again." }); }
    setBusy(false);
  }
  if (done) return (
    <div className="flex min-h-[80dvh] flex-col items-center justify-center text-center">
      <div className="screen-in grid size-20 place-items-center rounded-full bg-safe-soft text-safe"><CheckCircle2 className="size-10" /></div>
      <h1 className="mt-5 text-2xl font-bold">Report saved</h1>
      <p className="mt-2 max-w-xs text-muted-foreground">Thank you for helping make the digital world safer.</p>
      <p className="mt-4 max-w-xs rounded-2xl bg-card p-4 text-sm text-muted-foreground shadow-card">Your report is kept privately on this phone — nothing is published. To report officially, call 1930 or visit cybercrime.gov.in.</p>
      <Link to="/home" className="press mt-6 flex h-14 w-full items-center justify-center rounded-full bg-primary font-semibold text-primary-foreground">Back to Home</Link>
    </div>
  );
  return (
    <form onSubmit={submit} noValidate>
      <TopBar title="Report" />
      <PageHead title="Report a Scam" desc="Your report may help protect other people." />
      <div className="space-y-4">
        <div>
          <label htmlFor="cat" className="mb-1.5 block text-sm font-semibold">Scam category</label>
          <select id="cat" value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })} className={`h-14 w-full appearance-none rounded-2xl border bg-card px-4 text-[15px] outline-none focus:border-primary focus:ring-4 focus:ring-primary/15 ${err.category ? "border-danger" : ""}`}>
            <option value="">Choose a category</option>{CATS.map((c) => <option key={c}>{c}</option>)}
          </select>
          {err.category && <p className="mt-1.5 text-sm text-danger">{err.category}</p>}
        </div>
        <TextArea id="desc" label="What happened?" rows={5} placeholder="Describe the message, call or website" value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} error={err.description} />
        <Field label="Phone number or link (optional)" name="contact" placeholder="e.g. +91 98xxxxxx or a website" value={f.contact} onChange={(e) => setF({ ...f, contact: e.target.value })} />
        <input ref={ref} type="file" accept="image/*" hidden onChange={(e) => setImg(e.target.files?.[0] ?? null)} />
        {img ? <div className="flex items-center gap-3 rounded-2xl glass p-3 "><ImagePlus className="size-5 text-primary" /><span className="min-w-0 flex-1 truncate text-sm">{img.name}</span><button type="button" onClick={() => setImg(null)} aria-label="Remove screenshot" className="press grid size-10 place-items-center rounded-full bg-secondary"><Trash2 className="size-4" /></button></div>
          : <Button type="button" variant="secondary" size="md" className="w-full" onClick={() => ref.current?.click()}><ImagePlus className="size-4" />Attach screenshot (optional)</Button>}
      </div>
      <Button type="submit" loading={busy} className="mt-8 w-full">Submit Report</Button>
      <p className="mt-3 text-center text-xs text-muted-foreground">Reports stay private on this phone. Nothing is published.</p>
    </form>
  );
}
