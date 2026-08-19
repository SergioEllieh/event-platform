import { createAdminClient } from "@/lib/supabase/admin";
import { publicMediaUrl } from "@/lib/storage";
import type { EventRow, EventSettingsRow, PublicEvent } from "@/lib/types/database";

/** Only `active` events are resolvable publicly -- draft events 404, and
 *  archived events either 404 or render a configured archived message
 *  (left as a follow-up: see README "Known gaps"). Uses the service-role
 *  client because this runs on the server and we want one consistent
 *  code path regardless of RLS nuances, but still filters status itself
 *  rather than assuming RLS already did. */
export async function getPublicEventBySlug(slug: string): Promise<PublicEvent | null> {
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

  if (!settings || !settings.gallery_enabled) return null;

  return {
    slug: event.slug,
    name: event.name,
    subtitle: event.subtitle,
    eventType: event.event_type,
    themeKey: event.theme_key,
    eventDate: event.event_date,
    eventTime: event.event_time,
    location: event.location,
    description: event.description,
    heroImageUrl: publicMediaUrl(event.hero_image_path),
    coverImageUrl: publicMediaUrl(event.cover_image_path),
    logoUrl: publicMediaUrl(event.logo_path),
    settings: {
      allow_uploads: settings.allow_uploads,
      allow_photos: settings.allow_photos,
      allow_videos: settings.allow_videos,
      allow_uploader_name: settings.allow_uploader_name,
      show_uploader_names: settings.show_uploader_names,
      allow_downloads: settings.allow_downloads,
      gallery_enabled: settings.gallery_enabled,
    },
  };
}

/** Internal lookup (by id) used by admin/developer routes -- returns the
 *  full row, not the trimmed public shape. */
export async function getEventById(id: string): Promise<EventRow | null> {
  const admin = createAdminClient();
  const { data } = await admin.from("events").select("*").eq("id", id).maybeSingle<EventRow>();
  return data;
}

/** Events a given profile can see in /admin: every event for a developer,
 *  or only the events they're an enabled admin of. */
export async function getAdminEventList(userId: string, isDeveloper: boolean): Promise<EventRow[]> {
  const admin = createAdminClient();
  if (isDeveloper) {
    const { data } = await admin.from("events").select("*").order("created_at", { ascending: false });
    return (data ?? []) as EventRow[];
  }
  const { data } = await admin
    .from("event_admins")
    .select("events(*)")
    .eq("user_id", userId)
    .eq("disabled", false);
  return (data ?? []).flatMap((row) => (row.events ? [row.events as unknown as EventRow] : []));
}
