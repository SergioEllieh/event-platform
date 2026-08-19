import { randomUUID } from "crypto";
import type { EventSettingsRow, MediaType } from "@/lib/types/database";

const ALLOWED_IMAGE_MIME = new Set(["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"]);
const ALLOWED_VIDEO_MIME = new Set(["video/mp4", "video/quicktime", "video/webm", "video/x-m4v"]);

export class UploadRejected extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

/** Sniffs the real file type from its first bytes (magic numbers) rather
 *  than trusting the browser-reported Content-Type or the filename
 *  extension, per "do not trust the client". Falls back to the declared
 *  mime for formats not worth hand-rolling a signature for (still gated by
 *  the allow-list below). */
function sniffMimeType(bytes: Uint8Array, declaredMime: string): string {
  const hex = (n: number) => bytes[n]?.toString(16).padStart(2, "0");
  const sig4 = [hex(0), hex(1), hex(2), hex(3)].join("");

  if (sig4.startsWith("ffd8")) return "image/jpeg";
  if (sig4 === "89504e47") return "image/png";
  if (bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50) return "image/webp";
  if (sig4 === "66747970" || (bytes[4] === 0x66 && bytes[5] === 0x74 && bytes[6] === 0x79 && bytes[7] === 0x70)) {
    // ftyp box -- mp4/mov family; keep the browser's mp4 vs mov distinction
    if (declaredMime === "video/quicktime") return "video/quicktime";
    return "video/mp4";
  }
  if (sig4 === "1a45dfa3") return "video/webm";

  return declaredMime;
}

export interface ValidatedUpload {
  mediaType: MediaType;
  mimeType: string;
  storageFileName: string;
}

export function validateUploadFile(params: {
  headerBytes: Uint8Array;
  declaredMime: string;
  originalName: string;
  sizeBytes: number;
  settings: EventSettingsRow;
  maxUploadMb: number;
}): ValidatedUpload {
  const { headerBytes, declaredMime, sizeBytes, settings, maxUploadMb } = params;

  if (!settings.allow_uploads) {
    throw new UploadRejected("Uploads are disabled for this event", 403);
  }

  const realMime = sniffMimeType(headerBytes, declaredMime);
  const isImage = ALLOWED_IMAGE_MIME.has(realMime);
  const isVideo = ALLOWED_VIDEO_MIME.has(realMime);

  if (!isImage && !isVideo) {
    throw new UploadRejected(`Unsupported file type: ${realMime}`);
  }
  if (isImage && !settings.allow_photos) {
    throw new UploadRejected("Photo uploads are disabled for this event", 403);
  }
  if (isVideo && !settings.allow_videos) {
    throw new UploadRejected("Video uploads are disabled for this event", 403);
  }
  if (sizeBytes > maxUploadMb * 1024 * 1024) {
    throw new UploadRejected(`File exceeds the ${maxUploadMb}MB limit`);
  }
  if (sizeBytes <= 0) {
    throw new UploadRejected("Empty file");
  }

  // Never trust the original filename -- generate a safe, collision-proof
  // storage name instead.
  const ext = isImage ? realMime.split("/")[1].replace("jpeg", "jpg") : realMime.split("/")[1];
  const storageFileName = `${randomUUID()}.${ext}`;

  return {
    mediaType: isImage ? "photo" : "video",
    mimeType: realMime,
    storageFileName,
  };
}
