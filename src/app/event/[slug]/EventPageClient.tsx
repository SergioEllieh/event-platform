"use client";

import { useState } from "react";
import { Gallery } from "@/components/gallery/Gallery";
import { UploadModal } from "@/components/upload/UploadModal";
import { ShareButton } from "@/components/shared/ShareButton";
import type { PublicEvent } from "@/lib/types/database";
import type { ThemeDefinition } from "@/themes/types";

export function EventPageClient({ event, theme }: { event: PublicEvent; theme: ThemeDefinition }) {
  const [uploadOpen, setUploadOpen] = useState(false);
  const { Hero, GallerySection, UploadCta } = theme;

  const eventUrl = typeof window !== "undefined" ? window.location.href : "";

  return (
    <>
      <Hero event={event} />

      <div className="mx-auto flex max-w-6xl justify-end px-4 pt-4">
        <ShareButton url={eventUrl} title={event.name} />
      </div>

      {event.settings.gallery_enabled && (
        <GallerySection event={event}>
          <Gallery slug={event.slug} allowDownload={event.settings.allow_downloads} />
        </GallerySection>
      )}

      {event.settings.allow_uploads && (
        <>
          <UploadCta event={event} onOpenUpload={() => setUploadOpen(true)} />
          <UploadModal
            slug={event.slug}
            open={uploadOpen}
            onClose={() => setUploadOpen(false)}
            allowPhotos={event.settings.allow_photos}
            allowVideos={event.settings.allow_videos}
            allowUploaderName={event.settings.allow_uploader_name}
            thankYouMessage={theme.uploadThankYouMessage}
          />
        </>
      )}

      <footer className="py-8 text-center text-xs text-inkMuted">
        Powered by EventShare
      </footer>
    </>
  );
}
