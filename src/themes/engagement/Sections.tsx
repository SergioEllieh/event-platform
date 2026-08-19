import type { ThemeComponentProps } from "../types";

export function EngagementGallerySection({ children }: ThemeComponentProps & { children: React.ReactNode }) {
  return (
    <section className="bg-base px-4 py-14 sm:px-8">
      <div className="mx-auto max-w-5xl">
        <h2 className="font-display text-3xl text-ink sm:text-4xl">The Gallery</h2>
        <p className="mt-1 text-sm text-inkMuted">Photos from everyone who was there</p>
      </div>
      <div className="mx-auto mt-8 max-w-6xl">{children}</div>
    </section>
  );
}

export function EngagementUploadCta({ onOpenUpload }: ThemeComponentProps & { onOpenUpload: () => void }) {
  return (
    <button
      onClick={onOpenUpload}
      className="fixed bottom-6 right-6 z-40 rounded-theme bg-accent px-6 py-3 font-body text-sm font-medium text-accentContrast shadow-theme transition hover:opacity-90"
    >
      Add Your Photos
    </button>
  );
}
