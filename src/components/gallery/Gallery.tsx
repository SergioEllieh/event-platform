"use client";

import { useCallback, useEffect, useState } from "react";
import { MediaGrid } from "./MediaGrid";
import { Lightbox } from "./Lightbox";
import type { GalleryMediaItem } from "./types";

const PAGE_SIZE = 30;

export function Gallery({ slug, allowDownload }: { slug: string; allowDownload: boolean }) {
  const [items, setItems] = useState<GalleryMediaItem[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(true);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const loadMore = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ limit: String(PAGE_SIZE) });
    if (cursor) params.set("cursor", cursor);
    const res = await fetch(`/api/events/${slug}/media?${params.toString()}`);
    if (res.ok) {
      const data = await res.json();
      setItems((prev) => [...prev, ...data.items]);
      setCursor(data.nextCursor);
      setHasMore(Boolean(data.nextCursor));
    }
    setLoading(false);
  }, [slug, cursor]);

  useEffect(() => {
    loadMore();
    // Only run once on mount -- loadMore's cursor dependency would otherwise
    // re-trigger this effect.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div>
      <MediaGrid items={items} onOpen={setLightboxIndex} />

      {hasMore && (
        <div className="mt-8 flex justify-center">
          <button
            onClick={loadMore}
            disabled={loading}
            className="rounded-theme border border-border bg-surface px-6 py-2 text-sm text-inkMuted transition hover:text-ink disabled:opacity-50"
          >
            {loading ? "Loading…" : "Load more"}
          </button>
        </div>
      )}

      {lightboxIndex !== null && (
        <Lightbox
          items={items}
          index={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onNavigate={setLightboxIndex}
          allowDownload={allowDownload}
        />
      )}
    </div>
  );
}
