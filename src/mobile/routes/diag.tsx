/**
 * DIAGNOSTIC ROUTE — /diag
 *
 * This route is a temporary instrumentation harness for diagnosing the Gboard
 * IME composition freeze. It is NOT part of the production app.
 *
 * Tests:
 *   A. Plain HTML input (no React state, no classes)
 *   B. React controlled input (useState + onChange only)
 *   C. Field component (the actual ShieldOne UI kit input)
 *   D. StrictMode wrapper around C (to isolate StrictMode impact)
 *   E. screen-in animated ancestor wrapping C (to isolate transform/animation impact)
 *
 * Event log: last 12 events shown on-screen (no PII — only event type, char count, timestamp)
 */

import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useReducer, useRef, useState } from "react";
import { Field, TopBar } from "@/mobile/components/kit";
import React from "react";

export const Route = createFileRoute("/diag")({
  head: () => ({ meta: [{ title: "IME Diagnostic" }] }),
  component: DiagPage,
});

// ─── Event Logger ────────────────────────────────────────────────────────────

type LogEntry = { seq: number; kind: string; detail: string; ts: string };
let _seq = 0;

function useEventLog() {
  const [log, dispatch] = useReducer(
    (prev: LogEntry[], next: LogEntry) => [next, ...prev].slice(0, 12),
    []
  );
  const push = (kind: string, detail: string) => {
    dispatch({
      seq: ++_seq,
      kind,
      detail,
      ts: new Date().toISOString().slice(11, 23),
    });
  };
  return { log, push };
}

// Safe detail helper — NEVER logs actual text content
function safeDetail(e: Event | React.SyntheticEvent): string {
  const target = (e as any).target as HTMLInputElement | null;
  const len = target?.value?.length ?? "?";
  if (e instanceof CompositionEvent) return `data-len:${(e as CompositionEvent).data?.length ?? 0} val-len:${len}`;
  if (e.type === "beforeinput") return `inputType:${(e as InputEvent).inputType} val-len:${len}`;
  return `val-len:${len}`;
}

// ─── Mount/unmount tracker ───────────────────────────────────────────────────

function MountTracker({ label, push }: { label: string; push: (k: string, d: string) => void }) {
  useEffect(() => {
    push("MOUNT", label);
    return () => push("UNMOUNT", label);
  }, []);
  return null;
}

// ─── Plain HTML input (Test A) ───────────────────────────────────────────────

function TestA({ push }: { push: (k: string, d: string) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const handlers: [string, EventListener][] = [
      ["focus", () => push("A:focus", "")],
      ["blur", () => push("A:blur", "")],
      ["compositionstart", (e) => push("A:compositionstart", safeDetail(e))],
      ["compositionupdate", (e) => push("A:compositionupdate", safeDetail(e))],
      ["compositionend", (e) => push("A:compositionend", safeDetail(e))],
      ["beforeinput", (e) => push("A:beforeinput", safeDetail(e))],
      ["input", (e) => push("A:input", safeDetail(e))],
      ["keydown", () => push("A:keydown", "")],
    ];
    handlers.forEach(([t, h]) => el.addEventListener(t, h));
    return () => handlers.forEach(([t, h]) => el.removeEventListener(t, h));
  }, []);
  return (
    <div style={{ marginBottom: 12 }}>
      <label style={{ fontSize: 11, fontWeight: 600, display: "block", marginBottom: 4, color: "#64748b" }}>
        A — Raw HTML input (zero React state)
      </label>
      <input
        ref={ref}
        type="text"
        placeholder="Type here (Test A)"
        style={{
          display: "block", width: "100%", padding: "10px 12px",
          fontSize: 15, border: "1.5px solid #e2e8f0", borderRadius: 10,
          outline: "none", boxSizing: "border-box", background: "#fff", color: "#1e1b4b",
        }}
      />
    </div>
  );
}

// ─── React controlled input (Test B) ─────────────────────────────────────────

function TestB({ push }: { push: (k: string, d: string) => void }) {
  const [val, setVal] = useState("");
  return (
    <div style={{ marginBottom: 12 }}>
      <MountTracker label="TestB" push={push} />
      <label style={{ fontSize: 11, fontWeight: 600, display: "block", marginBottom: 4, color: "#64748b" }}>
        B — React controlled input (useState only) · len:{val.length}
      </label>
      <input
        type="text"
        value={val}
        placeholder="Type here (Test B)"
        onFocus={() => push("B:focus", "")}
        onBlur={() => push("B:blur", "")}
        onCompositionStart={(e) => push("B:compositionstart", safeDetail(e))}
        onCompositionUpdate={(e) => push("B:compositionupdate", safeDetail(e))}
        onCompositionEnd={(e) => push("B:compositionend", safeDetail(e))}
        onBeforeInput={(e) => push("B:beforeinput", safeDetail(e))}
        onInput={(e) => push("B:input", safeDetail(e))}
        onChange={(e) => { push("B:change", `val-len:${e.target.value.length}`); setVal(e.target.value); }}
        style={{
          display: "block", width: "100%", padding: "10px 12px",
          fontSize: 15, border: "1.5px solid #e2e8f0", borderRadius: 10,
          outline: "none", boxSizing: "border-box", background: "#fff", color: "#1e1b4b",
        }}
      />
    </div>
  );
}

// ─── Field component (Test C) ─────────────────────────────────────────────────

function TestC({ push }: { push: (k: string, d: string) => void }) {
  const [val, setVal] = useState("");
  return (
    <div style={{ marginBottom: 12 }}>
      <MountTracker label="TestC" push={push} />
      <Field
        label={`C — ShieldOne Field component · len:${val.length}`}
        name="testc"
        autoComplete="off"
        placeholder="Type here (Test C)"
        value={val}
        onFocus={() => push("C:focus", "")}
        onBlur={() => push("C:blur", "")}
        onCompositionStart={(e) => push("C:compositionstart", safeDetail(e))}
        onCompositionUpdate={(e) => push("C:compositionupdate", safeDetail(e))}
        onCompositionEnd={(e) => push("C:compositionend", safeDetail(e))}
        onBeforeInput={(e) => push("C:beforeinput", safeDetail(e))}
        onInput={(e) => push("C:input", safeDetail(e))}
        onChange={(e) => { push("C:change", `val-len:${e.target.value.length}`); setVal(e.target.value); }}
      />
    </div>
  );
}

// ─── Field inside StrictMode (Test D) ────────────────────────────────────────

function TestD({ push }: { push: (k: string, d: string) => void }) {
  const [val, setVal] = useState("");
  return (
    <div style={{ marginBottom: 12 }}>
      <React.StrictMode>
        <MountTracker label="TestD(StrictMode)" push={push} />
        <Field
          label={`D — Field inside StrictMode · len:${val.length}`}
          name="testd"
          autoComplete="off"
          placeholder="Type here (Test D)"
          value={val}
          onFocus={() => push("D:focus", "")}
          onBlur={() => push("D:blur", "")}
          onCompositionStart={(e) => push("D:compositionstart", safeDetail(e))}
          onCompositionUpdate={(e) => push("D:compositionupdate", safeDetail(e))}
          onCompositionEnd={(e) => push("D:compositionend", safeDetail(e))}
          onBeforeInput={(e) => push("D:beforeinput", safeDetail(e))}
          onInput={(e) => push("D:input", safeDetail(e))}
          onChange={(e) => { push("D:change", `val-len:${e.target.value.length}`); setVal(e.target.value); }}
        />
      </React.StrictMode>
    </div>
  );
}

// ─── Field inside screen-in animated ancestor (Test E) ───────────────────────

function TestE({ push }: { push: (k: string, d: string) => void }) {
  const [val, setVal] = useState("");
  return (
    // Exact same ancestor structure as the real login form
    <div className="screen-in" style={{ marginBottom: 12 }}>
      <MountTracker label="TestE" push={push} />
      <Field
        label={`E — Field inside screen-in ancestor · len:${val.length}`}
        name="teste"
        autoComplete="off"
        placeholder="Type here (Test E)"
        value={val}
        onFocus={() => push("E:focus", "")}
        onBlur={() => push("E:blur", "")}
        onCompositionStart={(e) => push("E:compositionstart", safeDetail(e))}
        onCompositionUpdate={(e) => push("E:compositionupdate", safeDetail(e))}
        onCompositionEnd={(e) => push("E:compositionend", safeDetail(e))}
        onBeforeInput={(e) => push("E:beforeinput", safeDetail(e))}
        onInput={(e) => push("E:input", safeDetail(e))}
          onChange={(e) => { push("E:change", `val-len:${e.target.value.length}`); setVal(e.target.value); }}
      />
    </div>
  );
}

// ─── Store subscription counter (Hypothesis 1 evidence) ──────────────────────

function StoreSubscriptionMonitor({ push }: { push: (k: string, d: string) => void }) {
  // Count how many times useSyncExternalStore notifies subscribers
  // by watching localStorage for the shieldone.v1 key writes.
  useEffect(() => {
    const original = localStorage.setItem.bind(localStorage);
    let count = 0;
    (localStorage as any).setItem = function (key: string, value: string) {
      if (key === "shieldone.v1") {
        count++;
        push("STORE:write", `write#${count}`);
      }
      return original(key, value);
    };
    return () => {
      (localStorage as any).setItem = original;
    };
  }, []);
  return null;
}

// ─── Main diagnostic page ─────────────────────────────────────────────────────

function DiagPage() {
  const { log, push } = useEventLog();

  return (
    <div style={{ minHeight: "100vh", background: "#f8fafc", padding: "16px 16px 120px", fontFamily: "system-ui, sans-serif" }}>
      <StoreSubscriptionMonitor push={push} />
      <TopBar title="IME Diagnostic" />

      <div style={{ background: "#1e1b4b", color: "#fff", borderRadius: 12, padding: "10px 14px", marginBottom: 16 }}>
        <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 2 }}>IME Diagnostic · ShieldOne</div>
        <div style={{ fontSize: 10, opacity: 0.7 }}>
          Type in each input. Watch the event log. Check which test freezes.
        </div>
      </div>

      <TestA push={push} />
      <TestB push={push} />
      <TestC push={push} />
      <TestD push={push} />
      <TestE push={push} />

      {/* Event log */}
      <div style={{ marginTop: 16, background: "#0f172a", borderRadius: 10, padding: "10px 12px" }}>
        <div style={{ fontSize: 10, fontWeight: 700, color: "#94a3b8", marginBottom: 6, letterSpacing: "0.08em", textTransform: "uppercase" }}>
          Event Log (newest first)
        </div>
        {log.length === 0 && (
          <div style={{ fontSize: 11, color: "#475569" }}>No events yet — tap an input above</div>
        )}
        {log.map((e) => (
          <div key={e.seq} style={{ display: "flex", gap: 6, fontSize: 10, lineHeight: 1.6 }}>
            <span style={{ color: "#64748b", minWidth: 70 }}>{e.ts}</span>
            <span style={{
              color: e.kind.includes("freeze") || e.kind.includes("UNMOUNT") ? "#f87171"
                : e.kind.includes("STORE") ? "#fb923c"
                : e.kind.includes("compositionend") || e.kind.includes("change") ? "#4ade80"
                : "#e2e8f0",
              minWidth: 180,
            }}>{e.kind}</span>
            <span style={{ color: "#64748b" }}>{e.detail}</span>
          </div>
        ))}
      </div>

      {/* Instructions */}
      <div style={{ marginTop: 12, background: "#fef9c3", borderRadius: 10, padding: "10px 12px", fontSize: 11, lineHeight: 1.6, color: "#713f12" }}>
        <strong>What to record:</strong><br />
        1. Which test (A–E) allows typing normally?<br />
        2. Which test freezes after a keypress?<br />
        3. What is the LAST event shown before the freeze?<br />
        4. Do STORE:write events appear during typing?<br />
        5. Does UNMOUNT appear while focus is in an input?
      </div>
    </div>
  );
}
