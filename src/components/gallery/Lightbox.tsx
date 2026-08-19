"use client";

import { useEffect, useRef } from "react";
import { X, ChevronLeft, ChevronRight, Download } from "lucide-react";
import type { GalleryMediaItem } from "./types";

interface Props {
  items: GalleryMediaItem[];
  index: number;
  onClose: () => void;
  onNavigate: (index: number) => void;
  allowDownload: boolean;
}

export function Lightbox({ items, index, onClose, onNavigate, allowDownload }: Props) {
  const touchStartX = useRef<number | null>(null);
  const item = items[index];

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onNavigate(Math.min(index + 1, items.length - 1));
      if (e.key === "ArrowLeft") onNavigate(Math.max(index - 1, 0));
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, items.length, onClose, onNavigate]);

  if (!item) return null;

  const hasPrev = index > 0;
  const hasNext = index < items.length - 1;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-black/95"
      onTouchStart={(e) => (touchStartX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchStartX.current === null) return;
        const delta = e.changedTouches[0].clientX - touchStartX.current;
        if (delta > 60 && hasPrev) onNavigate(index - 1);
        if (delta < -60 && hasNext) onNavigate(index + 1);
        touchStartX.current = null;
      }}
    >
      <div className="flex items-center justify-between p-4">
        <span className="text-sm text-white/70">
          {index + 1} / {items.length}
          {item.uploaderName ? ` · ${item.uploaderName}` : ""}
        </span>
        <div className="flex items-center gap-3">
          {allowDownload && (
            <a
              href={item.url}
              download
              className="rounded-full p-2 text-white/80 hover:bg-white/10 hover:text-white"
            >
              <Download className="h-5 w-5" />
            </a>
          )}
          <button onClick={onClose} className="rounded-full p-2 text-white/80 hover:bg-white/10 hover:text-white">
            <X className="h-6 w-6" />
          </button>
        </div>
      </div>

      <div className="relative flex flex-1 items-center justify-center px-2 pb-4">
        {hasPrev && (
          <button
            onClick={() => onNavigate(index - 1)}
            className="absolute left-2 z-10 hidden rounded-full bg-black/40 p-2 text-white sm:block"
          >
            <ChevronLeft className="h-7 w-7" />
          </button>
        )}

        {item.type === "photo" ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={item.url} alt="" className="max-h-full max-w-full object-contain" />
        ) : (
          <video src={item.url} controls autoPlay playsInline className="max-h-full max-w-full" />
        )}

        {hasNext && (
          <button
            onClick={() => onNavigate(index + 1)}
            className="absolute right-2 z-10 hidden rounded-full bg-black/40 p-2 text-white sm:block"
          >
            <ChevronRight className="h-7 w-7" />
          </button>
        )}
      </div>
    </div>
  );
}
