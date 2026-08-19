import { createClient as createSupabaseClient } from "@supabase/supabase-js";

/** Service-role client -- bypasses RLS entirely. NEVER import this into
 *  client components, and never call it before a route/action has already
 *  verified the caller's role via `requireDeveloper` / `requireEventAdmin`
 *  (see src/lib/auth/roles.ts). This is what lets a verified event_admin
 *  write to their own event's media/settings without RLS needing to model
 *  every column-level restriction (e.g. "admin can edit event but not
 *  theme_key") -- the route handler enforces that instead. */
export function createAdminClient() {
  return createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } }
  );
}
