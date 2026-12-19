import { createClient } from "@supabase/supabase-js";
import type { Database } from "./types";

/** Lecture publique sans cookies : garde les pages statiques (ISR). */
export function createSupabasePublicClient() {
  return createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      auth: { persistSession: false, autoRefreshToken: false },
      db: { timeout: 3500, retry: false },
    },
  );
}
