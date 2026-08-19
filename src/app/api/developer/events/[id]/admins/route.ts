import { NextRequest, NextResponse } from "next/server";
import { requireDeveloper, AuthError } from "@/lib/auth/roles";
import { createAdminClient } from "@/lib/supabase/admin";

/** GET — list admins assigned to this event. */
export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    await requireDeveloper();
    const admin = createAdminClient();
    const { data, error } = await admin
      .from("event_admins")
      .select("*, profiles(email, display_name)")
      .eq("event_id", id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ admins: data });
  } catch (err) {
    if (err instanceof AuthError) return NextResponse.json({ error: err.message }, { status: err.status });
    return NextResponse.json({ error: "Unexpected error" }, { status: 500 });
  }
}

/** POST — assign an existing profile (by email) as admin of this event.
 *  Inviting a brand-new user (Supabase Auth invite email) is left as a
 *  follow-up; this assumes the profile already exists (they've signed in
 *  to /admin at least once) or you're pre-seeding profiles some other way. */
export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    await requireDeveloper();
    const body = await req.json();
    const email = String(body.email ?? "").toLowerCase().trim();
    if (!email) return NextResponse.json({ error: "Email required" }, { status: 400 });

    const admin = createAdminClient();
    const { data: profile } = await admin.from("profiles").select("id").eq("email", email).maybeSingle();
    if (!profile) {
      return NextResponse.json(
        { error: "No profile found for that email yet — ask them to sign in to /admin once first" },
        { status: 404 }
      );
    }

    const { data, error } = await admin
      .from("event_admins")
      .upsert({ event_id: id, user_id: profile.id, disabled: false }, { onConflict: "event_id,user_id" })
      .select("*")
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    return NextResponse.json({ admin: data });
  } catch (err) {
    if (err instanceof AuthError) return NextResponse.json({ error: err.message }, { status: err.status });
    return NextResponse.json({ error: "Unexpected error" }, { status: 500 });
  }
}

/** PATCH — enable/disable an existing assignment. Body: { adminRowId, disabled } */
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    await requireDeveloper();
    const body = await req.json();
    const admin = createAdminClient();
    const { data, error } = await admin
      .from("event_admins")
      .update({ disabled: Boolean(body.disabled) })
      .eq("event_id", id)
      .eq("id", body.adminRowId)
      .select("*")
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ admin: data });
  } catch (err) {
    if (err instanceof AuthError) return NextResponse.json({ error: err.message }, { status: err.status });
    return NextResponse.json({ error: "Unexpected error" }, { status: 500 });
  }
}
