import "server-only";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import type { ProfileRow } from "@/lib/types/database";

export class AuthError extends Error {
  status: number;
  constructor(message: string, status = 401) {
    super(message);
    this.status = status;
  }
}

/** Resolves the current session to a profile row, bootstrapping a profile
 *  (and, for whitelisted emails, the `developer` role) on first login.
 *  Every /admin and /developer route + page calls this -- authorization is
 *  never inferred from the frontend alone, per the "do not rely only on
 *  hiding buttons" requirement. */
export async function getCurrentProfile(): Promise<ProfileRow | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: existing } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  if (existing) return existing as ProfileRow;

  // First login: create the profile row. Service role needed because RLS
  // only allows a user to read/update their own row, not insert one before
  // it exists in some setups -- this keeps bootstrap reliable either way.
  const bootstrapEmails = (process.env.DEVELOPER_BOOTSTRAP_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);

  const role = bootstrapEmails.includes((user.email ?? "").toLowerCase())
    ? "developer"
    : "event_admin";

  const admin = createAdminClient();
  const { data: created } = await admin
    .from("profiles")
    .insert({ id: user.id, email: user.email, role })
    .select("*")
    .single();

  return created as ProfileRow;
}

/** Throws unless the caller is a developer. Use at the top of every
 *  /developer page and /api/developer/* route handler. */
export async function requireDeveloper(): Promise<ProfileRow> {
  const profile = await getCurrentProfile();
  if (!profile) throw new AuthError("Not signed in", 401);
  if (profile.role !== "developer") throw new AuthError("Developer access required", 403);
  return profile;
}

/** Throws unless the caller is a developer OR an enabled admin of the
 *  given event. Use at the top of every /admin/events/[id]/* page and
 *  every /api/admin/* route that touches a specific event's data. */
export async function requireEventAccess(eventId: string): Promise<ProfileRow> {
  const profile = await getCurrentProfile();
  if (!profile) throw new AuthError("Not signed in", 401);
  if (profile.role === "developer") return profile;

  const admin = createAdminClient();
  const { data } = await admin
    .from("event_admins")
    .select("id")
    .eq("event_id", eventId)
    .eq("user_id", profile.id)
    .eq("disabled", false)
    .maybeSingle();

  if (!data) throw new AuthError("You do not have access to this event", 403);
  return profile;
}

/** Fields an event_admin is never allowed to write, even if they craft a
 *  raw API request. Theme selection is developer-only per spec; slug and
 *  status/lifecycle are also developer-controlled. Strip these from any
 *  payload before an event_admin-scoped update reaches the database,
 *  regardless of what the client sent. */
export const DEVELOPER_ONLY_EVENT_FIELDS = [
  "theme_key",
  "status",
  "slug",
  "created_by",
  "storage_limit_mb",
  "expires_at",
] as const;

export function stripDeveloperOnlyFields<T extends Record<string, unknown>>(
  payload: T,
  isDeveloper: boolean
): Partial<T> {
  if (isDeveloper) return payload;
  const clone: Partial<T> = { ...payload };
  for (const field of DEVELOPER_ONLY_EVENT_FIELDS) {
    delete (clone as Record<string, unknown>)[field];
  }
  return clone;
}
