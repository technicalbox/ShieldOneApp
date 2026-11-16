import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ClipboardPaste, Link2, X } from "lucide-react";
import { useState } from "react";
import { Button, PageHead, Scanning, TopBar } from "@/mobile/components/kit";
import { runRealMobileScan } from "@/mobile/lib/scan-bridge";
import { pasteInto } from "./message";

export const Route = createFileRoute("/_authed/scan/link")({
  head: () => ({ meta: [{ title: "Check a Link — ShieldOne" }, { name: "description", content: "Check suspicious URLs before opening them." }, { property: "og:title", content: "Check a Link" }, { property: "og:description", content: "Check links before opening." }] }),
  component: LinkScan,
});

function LinkScan() {
  const nav = useNavigate();
  const [url, setUrl] = useState(""); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  async function scan(e: React.FormEvent) {
    e.preventDefault();
    if (!url.trim()) { setErr("Paste a website link first."); return; }
    setBusy(true);
    try {
      const s = await runRealMobileScan({ type: "link", input: url.trim() });
      nav({ to: "/result/$id", params: { id: s.id }, replace: true });
    } catch (e: any) {
      setErr(e?.message || "Failed to scan link. Please try again.");
      setBusy(false);
    }
  }
  if (busy) return <div><TopBar title="Link check" back={false} /><div className="mt-16"><Scanning label="Checking this link" /></div></div>;
  return (
    <form onSubmit={scan} noValidate>
      <TopBar title="Link check" />
      <PageHead title="Check a Link" desc="Check suspicious URLs before opening them." />
      <label htmlFor="url" className="mb-1.5 block text-sm font-semibold">Website link</label>
      <div className={`flex h-14 items-center gap-2 rounded-2xl border bg-card pl-4 pr-1.5 focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/15 ${err ? "border-danger" : ""}`}>
        <Link2 className="size-5 shrink-0 text-muted-foreground" />
        <input id="url" inputMode="url" autoCapitalize="off" autoCorrect="off" spellCheck={false} value={url} onChange={(e) => { setUrl(e.target.value); setErr(""); }} placeholder="Paste a website link here..." className="h-full min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted-foreground" />
        {url ? <button type="button" aria-label="Clear" onClick={() => setUrl("")} className="press grid size-11 place-items-center rounded-xl"><X className="size-4" /></button>
          : <button type="button" onClick={() => pasteInto(setUrl)} className="press inline-flex h-11 items-center gap-1.5 rounded-xl bg-primary-soft px-3 text-sm font-semibold text-primary"><ClipboardPaste className="size-4" />Paste</button>}
      </div>
      {err && <p className="mt-2 text-sm text-danger" role="alert">{err}</p>}
      <p className="mt-3 text-sm text-muted-foreground">Not sure whether a link is genuine? Check it before entering personal information.</p>
      <Button type="submit" className="mt-6 w-full">Check Link</Button>
      <p className="mt-4 text-center text-xs text-muted-foreground">ShieldOne never opens the link. It only reads the address.</p>
    </form>
  );
}
