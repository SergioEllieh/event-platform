import { createAdminClient } from "@/lib/supabase/admin";

export const MEDIA_BUCKET = "event-media";

export function mediaObjectPath(eventId: string, type: "photos" | "videos" | "thumbnails", fileName: string) {
  return `events/${eventId}/${type}/${fileName}`;
}

export function brandingObjectPath(eventId: string, fileName: string) {
  return `events/${eventId}/branding/${fileName}`;
}

/** All storage reads go through this so the public URL always reflects the
 *  configured bucket, and so we have one place to switch to signed URLs
 *  later if a bucket ever needs to go private. */
export function publicMediaUrl(path: string | null): string | null {
  if (!path) return null;
  const admin = createAdminClient();
  const { data } = admin.storage.from(MEDIA_BUCKET).getPublicUrl(path);
  return data.publicUrl;
}
