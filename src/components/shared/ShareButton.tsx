"use client";

import { Share2 } from "lucide-react";
import { toast } from "sonner";

export function ShareButton({ url, title }: { url: string; title: string }) {
  async function handleShare() {
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
      } catch {
        // user cancelled -- no-op
      }
      return;
    }
    await navigator.clipboard.writeText(url);
    toast.success("Link copied");
  }

  return (
    <button
      onClick={handleShare}
      className="inline-flex items-center gap-2 rounded-theme border border-border bg-surface px-4 py-2 text-sm text-ink hover:bg-surfaceMuted"
    >
      <Share2 className="h-4 w-4" />
      Share
    </button>
  );
}
