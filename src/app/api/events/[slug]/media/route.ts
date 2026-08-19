import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { mediaObjectPath, publicMediaUrl, MEDIA_BUCKET } from "@/lib/storage";
import { validateUploadFile, UploadRejected } from "@/lib/upload/validate";
import type { EventRow, EventSettingsRow, MediaRow } from "@/lib/types/database";

const MAX_UPLOAD_MB = Number(process.env.MAX_UPLOAD_MB ?? 200);
const MAX_FILES_PER_REQUEST = 20;

async function loadActiveEvent(slug: string) {
  const admin = createAdminClient();
  const { data: event } = await admin
    .from("events")
    .select("*")
    .eq("slug", slug)
    .eq("status", "active")
    .maybeSingle<EventRow>();
  if (!event) return null;

  const { data: settings } = await admin
    .from("event_settings")
    .select("*")
    .eq("event_id", event.id)
    .maybeSingle<EventSettingsRow>();
  if (!settings) return null;

  return { event, settings };
}

/** GET /api/events/[slug]/media — cursor-paginated, approved-only public
 *  media list, newest first. Cursor is the last item's created_at. */
export async function GET(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const loaded = await loadActiveEvent(slug);
  if (!loaded) return NextResponse.json({ error: "Event not found" }, { status: 404 });

  const { searchParams } = new URL(req.url);
  const limit = Math.min(Number(searchParams.get("limit") ?? 30), 60);
  const cursor = searchParams.get("cursor");

  const admin = createAdminClient();
  let query = admin
    .from("media")
    .select("*")
    .eq("event_id", loaded.event.id)
    .eq("status", "approved")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (cursor) query = query.lt("created_at", cursor);

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: "Failed to load media" }, { status: 500 });

  const rows = (data ?? []) as MediaRow[];
  const items = rows.map((row) => ({
    id: row.id,
    type: row.type,
    url: publicMediaUrl(row.storage_path),
    thumbnailUrl: publicMediaUrl(row.thumbnail_path),
    uploaderName: loaded.settings.show_uploader_names ? row.uploader_name : null,
    createdAt: row.created_at,
  }));

  const nextCursor = rows.length === limit ? rows[rows.length - 1].created_at : null;

  return NextResponse.json({ items, nextCursor });
}

/** POST /api/events/[slug]/media — guest upload, no auth required. Every
 *  trust decision (mime/size/permission) happens server-side; the client
 *  only supplies bytes + an optional display name. */
export async function POST(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const loaded = await loadActiveEvent(slug);
  if (!loaded) return NextResponse.json({ error: "Event not found" }, { status: 404 });
  const { event, settings } = loaded;

  if (!settings.allow_uploads) {
    return NextResponse.json({ error: "Uploads are disabled for this event" }, { status: 403 });
  }

  const formData = await req.formData();
  const files = formData.getAll("files").filter((f): f is File => f instanceof File);
  const uploaderNameRaw = formData.get("uploaderName");
  const uploaderName =
    settings.allow_uploader_name && typeof uploaderNameRaw === "string"
      ? uploaderNameRaw.slice(0, 80).trim() || null
      : null;

  if (files.length === 0) {
    return NextResponse.json({ error: "No files provided" }, { status: 400 });
  }
  if (files.length > MAX_FILES_PER_REQUEST) {
    return NextResponse.json({ error: `Max ${MAX_FILES_PER_REQUEST} files per upload` }, { status: 400 });
  }

  const admin = createAdminClient();
  const results: { fileName: string; ok: boolean; error?: string }[] = [];

  for (const file of files) {
    try {
      const buffer = Buffer.from(await file.arrayBuffer());
      const validated = validateUploadFile({
        headerBytes: buffer.subarray(0, 16),
        declaredMime: file.type,
        originalName: file.name,
        sizeBytes: buffer.byteLength,
        settings,
        maxUploadMb: MAX_UPLOAD_MB,
      });

      const folder = validated.mediaType === "photo" ? "photos" : "videos";
      const objectPath = mediaObjectPath(event.id, folder, validated.storageFileName);

      const { error: uploadError } = await admin.storage
        .from(MEDIA_BUCKET)
        .upload(objectPath, buffer, { contentType: validated.mimeType, upsert: false });

      if (uploadError) throw new Error(uploadError.message);

      const { error: insertError } = await admin.from("media").insert({
        event_id: event.id,
        type: validated.mediaType,
        storage_path: objectPath,
        uploader_name: uploaderName,
        status: settings.require_approval ? "pending" : "approved",
        file_size: buffer.byteLength,
        mime_type: validated.mimeType,
        uploaded_by_admin: false,
      });

      if (insertError) throw new Error(insertError.message);

      results.push({ fileName: file.name, ok: true });
    } catch (err) {
      const message = err instanceof UploadRejected ? err.message : "Upload failed";
      results.push({ fileName: file.name, ok: false, error: message });
    }
  }

  const failed = results.filter((r) => !r.ok);
  if (failed.length === results.length) {
    return NextResponse.json({ error: "All uploads failed", results }, { status: 400 });
  }

  return NextResponse.json({ results, pending: settings.require_approval });
}
