import type { MediaType } from "@/lib/types/database";

export interface GalleryMediaItem {
  id: string;
  type: MediaType;
  url: string;
  thumbnailUrl: string | null;
  uploaderName: string | null;
  createdAt: string;
}
