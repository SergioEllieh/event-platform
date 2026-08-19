import { NextRequest, NextResponse } from "next/server";
import { requireEventAccess, AuthError } from "@/lib/auth/roles";
import { createAdminClient } from "@/lib/supabase/admin";
import { MEDIA_BUCKET } from "@/lib/storage";
import type { MediaRow } from "@/lib/types/database";

async function loadMediaOrThrow(id: string) {
  const admin = createAdminClient();
  const { data, error } = await admin.from("media").select("*").eq("id", id).maybeSingle<MediaRow>();
  if (error || !data) throw new Error("Media not found");
  return data;
}

/** PATCH /api/admin/media/[id] — approve, reject, feature/unfeature,
 *  reorder. Access is checked against the media row's event_id, not a
 *  developer-only shortcut, so an admin of Event A can never touch a
 *  media row belonging to Event B even if they guess its id. */
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const media = await loadMediaOrThrow(id);
    await requireEventAccess(media.event_id);

    const body = await req.json();
    const payload: Record<string, unknown> = {};
    if (body.status && ["pending", "approved", "rejected"].includes(body.status)) {
      payload.status = body.status;
    }
    if (typeof body.featured === "boolean") payload.featured = body.featured;
    if (typeof body.sort_order === "number") payload.sort_order = body.sort_order;

    if (Object.keys(payload).length === 0) {
      return NextResponse.json({ error: "No valid fields provided" }, { status: 400 });
    }

    const admin = createAdminClient();
    const { data, error } = await admin.from("media").update(payload).eq("id", id).select("*").single();
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    return NextResponse.json({ media: data });
  } catch (err) {
    if (err instanceof AuthError) return NextResponse.json({ error: err.message }, { status: err.status });
    return NextResponse.json({ error: "Media not found" }, { status: 404 });
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const media = await loadMediaOrThrow(id);
    await requireEventAccess(media.event_id);

    const admin = createAdminClient();
    await admin.storage.from(MEDIA_BUCKET).remove([media.storage_path, ...(media.thumbnail_path ? [media.thumbnail_path] : [])]);
    const { error } = await admin.from("media").delete().eq("id", id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) return NextResponse.json({ error: err.message }, { status: err.status });
    return NextResponse.json({ error: "Media not found" }, { status: 404 });
  }
}
