# Sprint 6 — One connected product

Goal: every page connected, every CTA meaningful, dashboard driven by the signed-in user's real data. No redesign of the landing, scanner pipeline, Three.js experience, auth mechanics, or database schema.

## 1. Dashboard becomes live

All panels read the authenticated user's own rows (scans, scan_findings, notifications, profiles). No invented metrics anywhere; when there is no data, the panel says so and points at the next useful action.

- **Safety status** — derived from the user's scans: total scanned, how many came back suspicious/fraud, verdict of the most recent scan, and a plain-language status line. Zero scans keeps today's "awaiting data" state.
- **Recent activity** — the latest few real events (scans run, findings raised), each clickable through to its scan.
- **Scan history** (already live) — shows the newest 8 with a "View all history" link to the new History page.
- **Notifications** — real rows, unread count, mark-as-read, link to the full Notifications page.
- **Quick actions** — the four cards carry their input mode into the scanner (text / link / image / QR) instead of all landing on the same blank scanner.
- **Welcome** — greeting plus a one-line honest state ("You've run 12 scans" / "You haven't scanned anything yet").

## 2. New pages

Each is lightweight and reuses existing components and tokens.

- **/history** — full scan history, filter chips (All · Safe · Suspicious · Dangerous), text search over summary/preview, click through to `/scan/:id`.
- **/profile** — display name (editable), avatar (upload/change), email (read-only), joined date.
- **/settings** — account section, password change, sign out, delete-account confirmation flow only (no deletion executed, clearly labelled as coming soon).
- **/notifications** — full list, mark as read (single and all), empty state.

All four sit behind the existing protected layout. Theme preference is skipped: the app is a committed dark visual world, so a toggle would be a fake control.

## 3. Public demo — /demo

A public page that reuses the exact scanner UI, pipeline view, evidence highlighting, and result layout, fed by curated pre-computed reports instead of the live pipeline. No AI calls, no auth, no writes, no duplicated components.

Cases: WhatsApp impersonation, fake bank KYC SMS, courier delivery phishing link, fake job offer.

Every "Analyze my own message" CTA goes to `/auth?redirect=/scan`, so after signing in the user lands directly in the real scanner.

## 4. Navigation and dead ends

- **Landing** keeps its design; its CTAs gain destinations: "Try ShieldOne" → `/demo`, "Get started" → `/auth`, and a session-aware entry that reads "Dashboard" when signed in and "Sign in" when not. The in-page section anchors stay as they are.
- **Authenticated nav** gets real links: Dashboard, Scanner, History, Notifications (with unread dot), Profile, Settings, Sign out. The current Settings item that points back to the dashboard is fixed.
- **Scan detail** gains "Back to history" alongside the existing dashboard link, and next/previous within the user's scans where available.
- **Scanner** links a completed scan to its saved permalink so results are never a dead end.
- Nothing links to a route that doesn't exist; any leftover placeholder nav is removed rather than left inert.

## 5. First-run experience

A new user sees a guided path, not blank cards: "Run your first scan", "See how ShieldOne works" (→ /demo), and an explanation that history and safety status build after the first scan. Same treatment on History and Notifications when empty.

## 6. Bugs found while reading the code (fixing, not redesigning)

- After sign-in the app always jumps to `/dashboard`, discarding the `redirect` the protected layout passes. It will validate and honour that param, so a blocked page is returned to.
- `/auth` currently throws a hydration/route-match error in the preview; will be resolved as part of the redirect work.

## Technical notes

- Reads go through the browser Supabase client under existing RLS, wrapped in TanStack Query with keys scoped by user id and invalidated after mutations (mark-as-read, profile update).
- Avatar upload needs one storage bucket (`avatars`, public read, owner-scoped writes). That's storage configuration, not a change to any existing table — flagging it since it's the only backend addition.
- Quick-action modes travel as a validated search param on `/scan`; the scanner reads it to preselect a tab. Pipeline logic untouched.
- Demo data lives in a plain module typed as the existing `ScanReport`, so the real result components render it unchanged.
- Every new route gets its own `head()`; `/demo` is indexable with proper OG text, the authenticated pages stay `noindex`.
