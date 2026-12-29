import "server-only";

import { createClient } from "@supabase/supabase-js";

/**
 * Supabase client with the secret key. It bypasses Row Level Security, so call
 * it only after checking who is signed in: the admin, or staff where the caller
 * hands back no more than they may see.
 */
export function createAdminClient() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
