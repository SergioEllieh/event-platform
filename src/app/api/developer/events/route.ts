import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireDeveloper, AuthError } from "@/lib/auth/roles";
import { createAdminClient } from "@/lib/supabase/admin";
import { generateUniqueEventSlug, normalizeSlug } from "@/lib/slug";
import { ALL_THEME_KEYS } from "@/themes/registry";

const createEventSchema = z.object({
  name: z.string().min(1).max(200),
  slug: z.string().min(1).max(200).optional(),
  eventType: z.enum(["wedding", "engagement", "birthday", "sports", "other"]),
  themeKey: z.enum(ALL_THEME_KEYS as [string, ...string[]]),
  eventDate: z.string().optional().nullable(),
  status: z.enum(["draft", "active", "archived"]).default("draft"),
  allowUploads: z.boolean().default(true),
  allowPhotos: z.boolean().default(true),
  allowVideos: z.boolean().default(true),
  requireApproval: z.boolean().default(false),
});

/** GET /api/developer/events — platform-wide event list. Developer-only:
 *  this is exactly the "view other customers" access an event_admin must
 *  never get, so requireDeveloper (not requireEventAccess) is mandatory
 *  here. */
export async function GET() {
  try {
    await requireDeveloper();
    const admin = createAdminClient();
    const { data, error } = await admin.from("events").select("*").order("created_at", { ascending: false });
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ events: data });
  } catch (err) {
    if (err instanceof AuthError) return NextResponse.json({ error: err.message }, { status: err.status });
    return NextResponse.json({ error: "Unexpected error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const profile = await requireDeveloper();
    const body = await req.json();
    const parsed = createEventSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
    }
    const input = parsed.data;

    const slug = input.slug
      ? await generateUniqueEventSlug(normalizeSlug(input.slug))
      : await generateUniqueEventSlug(input.name);

    const admin = createAdminClient();
    const { data: event, error } = await admin
      .from("events")
      .insert({
        name: input.name,
        slug,
        event_type: input.eventType,
        theme_key: input.themeKey,
        status: input.status,
        event_date: input.eventDate || null,
        created_by: profile.id,
      })
      .select("*")
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    // event_settings row is auto-created by the DB trigger on insert; patch
    // in the requested toggles.
    await admin
      .from("event_settings")
      .update({
        allow_uploads: input.allowUploads,
        allow_photos: input.allowPhotos,
        allow_videos: input.allowVideos,
        require_approval: input.requireApproval,
      })
      .eq("event_id", event.id);

    return NextResponse.json({ event }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) return NextResponse.json({ error: err.message }, { status: err.status });
    return NextResponse.json({ error: "Unexpected error" }, { status: 500 });
  }
}
