import { supabase } from "@/lib/supabase/client";
import type { ScanRequest, ScanStreamEvent } from "@/lib/scan/types";

/** Streams the live pipeline from the server, one event per stage. */
export async function streamScan(
  request: ScanRequest,
  onEvent: (event: ScanStreamEvent) => void,
  signal?: AbortSignal,
): Promise<void> {
  const {
    data: { session },
  } = await supabase.auth.getSession();
  const token = session?.access_token;
  if (!token) throw new Error("Your session expired. Sign in again to run a scan.");

  const init: RequestInit = {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(request),
  };
  if (signal) init.signal = signal;

  const response = await fetch("/api/scan/stream", init);

  if (!response.ok || !response.body) {
    if (response.status === 401) throw new Error("Your session expired. Sign in again.");
    throw new Error("The scanner is unavailable right now. Please try again.");
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    let boundary = buffer.indexOf("\n\n");
    while (boundary !== -1) {
      const frame = buffer.slice(0, boundary);
      buffer = buffer.slice(boundary + 2);
      const line = frame.split("\n").find((l) => l.startsWith("data: "));
      if (line) {
        try {
          onEvent(JSON.parse(line.slice(6)) as ScanStreamEvent);
        } catch {
          /* ignore malformed frame */
        }
      }
      boundary = buffer.indexOf("\n\n");
    }
  }
}
