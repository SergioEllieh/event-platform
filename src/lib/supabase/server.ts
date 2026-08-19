import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

/** Server client bound to the request's auth cookies -- used inside Server
 *  Components, Route Handlers, and Server Actions for anything that should
 *  run as "the logged-in user" and respect RLS (e.g. reading /admin data).
 *  For trusted writes that must bypass RLS after an explicit server-side
 *  role check, use `createAdminClient` from `./admin` instead. */
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // Called from a Server Component render -- middleware refreshes
            // the session cookie instead. Safe to ignore.
          }
        },
      },
    }
  );
}
