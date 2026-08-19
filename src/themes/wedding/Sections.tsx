import type { ThemeComponentProps } from "../types";

export function WeddingGallerySection({ children }: ThemeComponentProps & { children: React.ReactNode }) {
  return (
    <section className="bg-base px-4 py-16 sm:px-8">
      <div className="mx-auto max-w-5xl text-center">
        <span className="text-xs uppercase tracking-[0.3em] text-accent">Our Memories</span>
        <h2 className="mt-3 font-display text-4xl text-ink sm:text-5xl">Captured Moments</h2>
        <div className="mx-auto mt-5 h-px w-16 bg-accent" />
      </div>
      <div className="mx-auto mt-10 max-w-6xl">{children}</div>
    </section>
  );
}

export function WeddingUploadCta({ onOpenUpload }: ThemeComponentProps & { onOpenUpload: () => void }) {
  return (
    <button
      onClick={onOpenUpload}
      className="fixed bottom-6 left-1/2 z-40 -translate-x-1/2 rounded-theme border border-accent/40 bg-surface px-8 py-3 font-display text-sm uppercase tracking-[0.25em] text-ink shadow-theme transition hover:bg-surfaceMuted"
    >
      Share Your Photos
    </button>
  );
}
