import { NextRequest, NextResponse } from "next/server";
import { requireEventAccess, AuthError } from "@/lib/auth/roles";
import { createAdminClient } from "@/lib/supabase/admin";

const EDITABLE_SETTINGS = [
  "allow_uploads",
  "allow_photos",
  "allow_videos",
  "require_approval",
  "allow_uploader_name",
  "show_uploader_names",
  "allow_downloads",
  "gallery_enabled",
] as const;

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    await requireEventAccess(id);
    const body = await req.json();

    const payload: Record<string, boolean> = {};
    for (const field of EDITABLE_SETTINGS) {
      if (field in body) payload[field] = Boolean(body[field]);
    }
    if (Object.keys(payload).length === 0) {
      return NextResponse.json({ error: "No settings provided" }, { status: 400 });
    }

    const admin = createAdminClient();
    const { data, error } = await admin
      .from("event_settings")
      .update(payload)
      .eq("event_id", id)
      .select("*")
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    return NextResponse.json({ settings: data });
  } catch (err) {
    if (err instanceof AuthError) return NextResponse.json({ error: err.message }, { status: err.status });
    return NextResponse.json({ error: "Unexpected error" }, { status: 500 });
  }
}
