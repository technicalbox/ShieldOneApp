import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ShieldAlert, AlertCircle, Plus, X } from "lucide-react";
import { toast } from "sonner";
import { Reveal } from "@/components/primitives/reveal";
import { Action } from "@/components/primitives/action";
import { useSubmitReport } from "@/lib/intelligence/queries";
import { SCAM_TYPES, type ScamType } from "@/lib/intelligence/types";
import { useAuth } from "@/lib/auth/auth-context";

export const Route = createFileRoute("/_authenticated/intelligence/report")({
  head: () => ({
    meta: [{ title: "Report a Threat — ShieldOne" }],
  }),
  component: ReportPage,
});

function ReportPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const submitReport = useSubmitReport();

  const [scamType, setScamType] = useState<ScamType>("phishing");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [region, setRegion] = useState("");
  
  // Array inputs
  const [phoneNumbers, setPhoneNumbers] = useState<string[]>([]);
  const [urls, setUrls] = useState<string[]>([]);
  
  const [newPhone, setNewPhone] = useState("");
  const [newUrl, setNewUrl] = useState("");

  const addPhone = () => {
    if (newPhone.trim()) {
      setPhoneNumbers((prev) => [...prev, newPhone.trim()]);
      setNewPhone("");
    }
  };

  const addUrl = () => {
    if (newUrl.trim()) {
      setUrls((prev) => [...prev, newUrl.trim()]);
      setNewUrl("");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    if (title.length < 5) {
      toast.error("Please provide a clearer title (at least 5 characters).");
      return;
    }
    
    if (description.length < 20) {
      toast.error("Please provide more details in the description (at least 20 characters).");
      return;
    }

    try {
      const result = await submitReport.mutateAsync({
        reporter_id: user.id,
        scam_type: scamType,
        title,
        description,
        region: region.trim() || undefined,
        phone_numbers: phoneNumbers,
        urls: urls,
      });
      
      toast.success("Report submitted successfully for verification.");
      navigate({ to: `/intelligence/${result.id}` });
    } catch (error) {
      console.error(error);
      toast.error("Failed to submit the report. Please try again.");
    }
  };

  return (
    <main className="grain relative min-h-[100svh] bg-deep pb-24">
      <div className="relative z-10 mx-auto w-full max-w-[48rem] px-6 py-12 md:px-10 md:py-16">
        <Reveal>
          <div className="flex items-center gap-3 text-signal">
            <ShieldAlert className="size-6" />
            <h1 className="font-display text-3xl font-medium tracking-tight text-foreground md:text-4xl">
              Report a Scam
            </h1>
          </div>
          <p className="mt-4 text-base text-muted-foreground">
            Help protect the community. Submit details about a scam, phishing attempt, or fraud you've encountered.
          </p>
        </Reveal>

        <Reveal delay={0.1}>
          <form onSubmit={handleSubmit} className="mt-10 flex flex-col gap-8 rounded-3xl border border-hairline bg-surface/20 p-6 sm:p-10">
            {/* Core Details */}
            <div className="flex flex-col gap-6">
              <h2 className="text-lg font-medium text-foreground">Incident Details</h2>
              
              <div className="grid gap-6 sm:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-medium text-foreground">Scam Type</label>
                  <select
                    value={scamType}
                    onChange={(e) => setScamType(e.target.value as ScamType)}
                    className="h-11 w-full rounded-xl border border-hairline bg-surface/40 px-3 text-sm text-foreground focus:border-signal/40 focus:outline-none"
                  >
                    {SCAM_TYPES.map((type) => (
                      <option key={type} value={type} className="bg-deep">
                        {type.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-medium text-foreground">Region / Country (Optional)</label>
                  <input
                    type="text"
                    value={region}
                    onChange={(e) => setRegion(e.target.value)}
                    placeholder="e.g. US, IN, Global"
                    className="h-11 w-full rounded-xl border border-hairline bg-surface/40 px-3 text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-signal/40 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-foreground">Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="A short summary of the scam"
                  className="h-11 w-full rounded-xl border border-hairline bg-surface/40 px-3 text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-signal/40 focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-foreground">Description & Evidence</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe how the scam works, what they asked for, and any other details..."
                  className="min-h-[120px] w-full resize-y rounded-xl border border-hairline bg-surface/40 p-3 text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-signal/40 focus:outline-none"
                />
              </div>
            </div>

            <hr className="border-hairline" />

            {/* Threat Entities */}
            <div className="flex flex-col gap-6">
              <div>
                <h2 className="text-lg font-medium text-foreground">Threat Entities</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Attach phone numbers, URLs, or other identifiers used by the scammer.
                </p>
              </div>

              <div className="flex flex-col gap-4">
                <label className="text-sm font-medium text-foreground">Phone Numbers</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addPhone();
                      }
                    }}
                    placeholder="e.g. +1 555 0100"
                    className="h-11 flex-1 rounded-xl border border-hairline bg-surface/40 px-3 text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-signal/40 focus:outline-none"
                  />
                  <Action type="button" variant="outline" onClick={addPhone} className="h-11 px-4">
                    <Plus className="size-4" />
                  </Action>
                </div>
                {phoneNumbers.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {phoneNumbers.map((phone, i) => (
                      <span key={i} className="inline-flex items-center gap-1 rounded-full border border-hairline bg-surface/40 px-3 py-1 text-xs text-foreground">
                        {phone}
                        <button type="button" onClick={() => setPhoneNumbers(prev => prev.filter((_, idx) => idx !== i))} className="ml-1 text-muted-foreground hover:text-danger">
                          <X className="size-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-4">
                <label className="text-sm font-medium text-foreground">Malicious URLs</label>
                <div className="flex gap-2">
                  <input
                    type="url"
                    value={newUrl}
                    onChange={(e) => setNewUrl(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addUrl();
                      }
                    }}
                    placeholder="https://"
                    className="h-11 flex-1 rounded-xl border border-hairline bg-surface/40 px-3 text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-signal/40 focus:outline-none"
                  />
                  <Action type="button" variant="outline" onClick={addUrl} className="h-11 px-4">
                    <Plus className="size-4" />
                  </Action>
                </div>
                {urls.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {urls.map((url, i) => (
                      <span key={i} className="inline-flex items-center gap-1 rounded-full border border-hairline bg-surface/40 px-3 py-1 text-xs text-foreground">
                        {url}
                        <button type="button" onClick={() => setUrls(prev => prev.filter((_, idx) => idx !== i))} className="ml-1 text-muted-foreground hover:text-danger">
                          <X className="size-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-hairline pt-6">
              <p className="text-xs text-muted-foreground">
                <AlertCircle className="mr-1 inline-block size-3.5" />
                Reports are visible to the community.
              </p>
              <Action type="submit" variant="signal" size="lg" disabled={submitReport.isPending}>
                {submitReport.isPending ? "Submitting..." : "Submit Report"}
              </Action>
            </div>
          </form>
        </Reveal>
      </div>
    </main>
  );
}
