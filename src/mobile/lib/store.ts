import { useSyncExternalStore } from "react";
import type { Analysis } from "./analyzer";

export type ScanType = "message" | "link" | "screenshot" | "qr";
export type Scan = { id: string; type: ScanType; input: string; createdAt: number; result: Analysis };
export type User = { name: string; email: string; mobile: string };
export type Notice = { id: string; kind: "security" | "tip" | "report" | "account"; title: string; body: string; createdAt: number; read: boolean; to?: string };
export type Report = { id: string; category: string; description: string; contact?: string; hasImage: boolean; createdAt: number };
export type Lang = "en" | "te";
export type NotificationOnboardingState = "not_started" | "completed" | "maybe_later";

type State = {
  users: User[];
  session: string | null; // email
  remember: boolean;
  scans: Scan[];
  notices: Notice[];
  reports: Report[];
  completed: string[];
  lang: Lang;
  textScale: number;
  voice: boolean;
  notificationOnboardingState: NotificationOnboardingState;
};

const KEY = "shieldone.v1";
const initial: State = {
  users: [],
  session: null,
  remember: true,
  scans: [],
  notices: [
    {
      id: "n-welcome",
      kind: "account",
      title: "Welcome to ShieldOne",
      body: "Digital Threat Protection active. Check messages, links and QR codes before you tap.",
      createdAt: Date.now() - 3600000,
      read: false,
      to: "/scan",
    },
    {
      id: "n-tip-1",
      kind: "tip",
      title: "Tip: Verify UPI recipient",
      body: "Never enter your PIN to receive money. UPI PIN is only needed to send money.",
      createdAt: Date.now() - 7200000,
      read: false,
      to: "/learn/qr",
    },
  ],
  reports: [],
  completed: [],
  lang: "en",
  textScale: 1,
  voice: false,
  notificationOnboardingState: "not_started",
};

let state: State = initial;
let loaded = false;
const subs = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      state = { ...initial, ...parsed };
    }
  } catch {
    /* ignore */
  }
  applyPrefs();
}

function applyPrefs() {
  if (typeof document === "undefined") return;
  document.documentElement.style.setProperty("--text-scale", String(state.textScale));
  document.documentElement.lang = state.lang;
}

export function setState(fn: (s: State) => Partial<State>) {
  load();
  state = { ...state, ...fn(state) };
  if (typeof localStorage !== "undefined") {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {}
  }
  applyPrefs();
  subs.forEach((f) => f());
}

export function getState() {
  load();
  return state;
}

export function useStore<T>(sel: (s: State) => T): T {
  return useSyncExternalStore(
    (cb) => {
      subs.add(cb);
      return () => subs.delete(cb);
    },
    () => sel(getState()),
    () => sel(initial),
  );
}

export const useHydratedStore = () =>
  useSyncExternalStore(
    (cb) => {
      subs.add(cb);
      return () => subs.delete(cb);
    },
    () => true,
    () => false
  );

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

export function currentUser(s = getState()): User | null {
  if (!s.session) return null;
  return s.users.find((u) => u.email.toLowerCase() === s.session?.toLowerCase()) ?? {
    name: s.session.split("@")[0] || "User",
    email: s.session,
    mobile: "",
  };
}

export function addScan(type: ScanType, input: string, result: Analysis): Scan {
  const scan: Scan = { id: uid(), type, input, createdAt: Date.now(), result };
  setState((s) => ({
    scans: [scan, ...s.scans],
    notices:
      result.risk === "high" || result.risk === "suspicious"
        ? [
            {
              id: uid(),
              kind: "security" as const,
              title: result.risk === "high" ? "High-risk item detected" : "Suspicious item detected",
              body: `Your ${type} check found scam warning signs: ${result.verdict}`,
              createdAt: Date.now(),
              read: false,
              to: `/result/${scan.id}`,
            },
            ...s.notices,
          ]
        : s.notices,
  }));
  return scan;
}

export function updateScanResult(id: string, result: Analysis): void {
  setState((s) => ({
    scans: s.scans.map((sc) => (sc.id === id ? { ...sc, result } : sc)),
  }));
}

export function deleteScan(id: string): void {
  setState((s) => ({
    scans: s.scans.filter((sc) => sc.id !== id),
  }));
}

export function clearAllScans(): void {
  setState(() => ({
    scans: [],
  }));
}

export function setNotificationOnboardingState(state: NotificationOnboardingState): void {
  setState(() => ({
    notificationOnboardingState: state,
  }));
}

export { mobileLogin as login, mobileRegister as register, mobileLogout as logout, mobileResetPassword } from "./auth-bridge";
