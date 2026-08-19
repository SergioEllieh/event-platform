"use client";

import { createBrowserClient } from "@supabase/ssr";

/** Browser client -- anon key, subject to RLS. Only used for auth (sign in
 *  to /admin or /developer) and for reading data a signed-in user is
 *  allowed to see per RLS. Guest-facing pages never call this for writes;
 *  uploads go through server API routes instead. */
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
