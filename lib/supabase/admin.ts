import { createClient } from "@supabase/supabase-js";

// Uses the secret key, which skips Row Level Security. Server code only: the
// key has no NEXT_PUBLIC_ prefix, so Next.js never sends it to the browser.
export function createAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SECRET_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}
