import { NextRequest, NextResponse } from "next/server";
import { requireEventAccess, stripDeveloperOnlyFields, AuthError } from "@/lib/auth/roles";
import { createAdminClient } from "@/lib/supabase/admin";

const EDITABLE_FIELDS = [
  "name",
  "subtitle",
  "event_date",
  "event_time",
  "location",
  "description",
  "hero_image_path",
  "cover_image_path",
  "logo_path",
  // developer-only, but left in the allow-list here; stripDeveloperOnlyFields
  // removes it before the write if the caller isn't a developer.
  "theme_key",
  "status",
  "slug",
] as const;

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  try {
    const profile = await requireEventAccess(id);
    const body = await req.json();

    const payload: Record<string, unknown> = {};
    for (const field of EDITABLE_FIELDS) {
      if (field in body) payload[field] = body[field];
    }

    // The one server-side line that actually enforces "event admin cannot
    // change theme" for direct API calls, not just hidden UI.
    const safePayload = stripDeveloperOnlyFields(payload, profile.role === "developer");

    if (Object.keys(safePayload).length === 0) {
      return NextResponse.json({ error: "No editable fields provided" }, { status: 400 });
    }

    const admin = createAdminClient();
    const { data, error } = await admin.from("events").update(safePayload).eq("id", id).select("*").single();
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    return NextResponse.json({ event: data });
  } catch (err) {
    if (err instanceof AuthError) return NextResponse.json({ error: err.message }, { status: err.status });
    return NextResponse.json({ error: "Unexpected error" }, { status: 500 });
  }
}

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    await requireEventAccess(id);
    const admin = createAdminClient();
    const { data, error } = await admin.from("events").select("*").eq("id", id).single();
    if (error) return NextResponse.json({ error: error.message }, { status: 404 });
    return NextResponse.json({ event: data });
  } catch (err) {
    if (err instanceof AuthError) return NextResponse.json({ error: err.message }, { status: err.status });
    return NextResponse.json({ error: "Unexpected error" }, { status: 500 });
  }
}
