"use client";

import { Play } from "lucide-react";
import type { GalleryMediaItem } from "./types";

interface Props {
  items: GalleryMediaItem[];
  onOpen: (index: number) => void;
}

/** Responsive masonry-ish grid (CSS columns) shared by every theme. Themes
 *  only control what wraps this via `GallerySection`; the grid, lazy
 *  loading, and lightbox trigger logic stay identical across themes. */
export function MediaGrid({ items, onOpen }: Props) {
  if (items.length === 0) {
    return (
      <div className="rounded-theme border border-dashed border-border bg-surface py-16 text-center text-inkMuted">
        No photos yet — be the first to share one.
      </div>
    );
  }

  return (
    <div className="columns-2 gap-3 sm:columns-3 sm:gap-4 [column-fill:balance]">
      {items.map((item, index) => (
        <button
          key={item.id}
          onClick={() => onOpen(index)}
          className="group relative mb-3 block w-full overflow-hidden rounded-theme bg-surfaceMuted sm:mb-4"
        >
          {item.type === "photo" ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={item.thumbnailUrl ?? item.url}
              alt={item.uploaderName ? `Photo by ${item.uploaderName}` : "Event photo"}
              loading="lazy"
              className="w-full object-cover transition duration-300 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.thumbnailUrl ?? item.url}
                alt="Event video"
                loading="lazy"
                className="w-full object-cover"
              />
              <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                <Play className="h-10 w-10 text-white drop-shadow" fill="white" />
              </div>
            </div>
          )}
          {item.uploaderName && (
            <span className="absolute bottom-1.5 left-1.5 rounded bg-black/50 px-1.5 py-0.5 text-[10px] text-white">
              {item.uploaderName}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}
