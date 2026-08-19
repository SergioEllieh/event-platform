export type ThemeKey = "wedding" | "engagement" | "birthday" | "basketball";
export type EventType = "wedding" | "engagement" | "birthday" | "sports" | "other";
export type EventStatus = "draft" | "active" | "archived";
export type MediaType = "photo" | "video";
export type MediaStatus = "pending" | "approved" | "rejected";
export type AppRole = "developer" | "event_admin";

export interface EventRow {
  id: string;
  name: string;
  slug: string;
  event_type: EventType;
  theme_key: ThemeKey;
  status: EventStatus;
  subtitle: string | null;
  event_date: string | null;
  event_time: string | null;
  location: string | null;
  description: string | null;
  hero_image_path: string | null;
  cover_image_path: string | null;
  logo_path: string | null;
  expires_at: string | null;
  storage_limit_mb: number | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface EventSettingsRow {
  event_id: string;
  allow_uploads: boolean;
  allow_photos: boolean;
  allow_videos: boolean;
  require_approval: boolean;
  allow_uploader_name: boolean;
  show_uploader_names: boolean;
  allow_downloads: boolean;
  gallery_enabled: boolean;
  updated_at: string;
}

export interface MediaRow {
  id: string;
  event_id: string;
  type: MediaType;
  storage_path: string;
  thumbnail_path: string | null;
  uploader_name: string | null;
  status: MediaStatus;
  featured: boolean;
  sort_order: number;
  file_size: number | null;
  mime_type: string | null;
  width: number | null;
  height: number | null;
  duration_seconds: number | null;
  uploaded_by_admin: boolean;
  created_at: string;
}

export interface ProfileRow {
  id: string;
  email: string;
  role: AppRole;
  display_name: string | null;
  created_at: string;
}

export interface EventAdminRow {
  id: string;
  event_id: string;
  user_id: string;
  role: "admin";
  disabled: boolean;
  created_at: string;
}

/** Public-facing shape returned by GET /api/events/[slug] -- only what a
 *  guest needs, never internal fields like status/created_by. */
export interface PublicEvent {
  slug: string;
  name: string;
  subtitle: string | null;
  eventType: EventType;
  themeKey: ThemeKey;
  eventDate: string | null;
  eventTime: string | null;
  location: string | null;
  description: string | null;
  heroImageUrl: string | null;
  coverImageUrl: string | null;
  logoUrl: string | null;
  settings: Pick<
    EventSettingsRow,
    | "allow_uploads"
    | "allow_photos"
    | "allow_videos"
    | "allow_uploader_name"
    | "show_uploader_names"
    | "allow_downloads"
    | "gallery_enabled"
  >;
}
