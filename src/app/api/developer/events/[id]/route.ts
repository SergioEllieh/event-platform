import { NextRequest, NextResponse } from "next/server";
import { requireDeveloper, AuthError } from "@/lib/auth/roles";
import { createAdminClient } from "@/lib/supabase/admin";
import { ALL_THEME_KEYS } from "@/themes/registry";

const EDITABLE_FIELDS = [
  "name",
  "slug",
  "event_type",
  "theme_key",
  "status",
  "subtitle",
  "event_date",
  "event_time",
  "location",
  "description",
  "hero_image_path",
  "cover_image_path",
  "logo_path",
  "expires_at",
  "storage_limit_mb",
] as const;

/** PATCH /api/developer/events/[id] — the ONLY write path that can change
 *  theme_key. Changing themes is a pure presentation swap: it never
 *  touches media, event_settings, or event_admins rows, so photos/videos/
 *  uploads/admin access all survive a theme change untouched. */
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    await requireDeveloper();
    const body = await req.json();

    if (body.theme_key && !ALL_THEME_KEYS.includes(body.theme_key)) {
      return NextResponse.json({ error: "Invalid theme" }, { status: 400 });
    }

    const payload: Record<string, unknown> = {};
    for (const field of EDITABLE_FIELDS) {
      if (field in body) payload[field] = body[field];
    }
    if (Object.keys(payload).length === 0) {
      return NextResponse.json({ error: "No editable fields provided" }, { status: 400 });
    }

    const admin = createAdminClient();
    const { data, error } = await admin.from("events").update(payload).eq("id", id).select("*").single();
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    return NextResponse.json({ event: data });
  } catch (err) {
    if (err instanceof AuthError) return NextResponse.json({ error: err.message }, { status: err.status });
    return NextResponse.json({ error: "Unexpected error" }, { status: 500 });
  }
}

/** DELETE — developer only. Cascades to event_admins/event_settings/media
 *  rows via FK ON DELETE CASCADE; storage objects are removed best-effort
 *  first since Storage isn't covered by Postgres FKs. */
export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    await requireDeveloper();
    const admin = createAdminClient();

    const { data: mediaRows } = await admin.from("media").select("storage_path, thumbnail_path").eq("event_id", id);
    const paths = (mediaRows ?? []).flatMap((m) => [m.storage_path, m.thumbnail_path].filter(Boolean) as string[]);
    if (paths.length > 0) {
      await admin.storage.from("event-media").remove(paths);
    }

    const { error } = await admin.from("events").delete().eq("id", id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) return NextResponse.json({ error: err.message }, { status: err.status });
    return NextResponse.json({ error: "Unexpected error" }, { status: 500 });
  }
}
