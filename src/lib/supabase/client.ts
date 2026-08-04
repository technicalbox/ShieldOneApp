// Thin compatibility layer over the generated Cloud client.
// The generated client is the single source of truth for credentials.
import { supabase } from "@/integrations/supabase/client";

export { supabase };

/** True when backend credentials are present and the client can be used. */
export function isSupabaseConfigured(): boolean {
  return Boolean(
    import.meta.env["VITE_SUPABASE_URL"] && import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"],
  );
}

/** Returns the shared client (kept for call sites expecting a getter). */
export function getSupabase() {
  return supabase;
}
