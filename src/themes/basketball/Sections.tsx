import type { ThemeComponentProps } from "../types";

export function BasketballGallerySection({ children }: ThemeComponentProps & { children: React.ReactNode }) {
  return (
    <section className="bg-base px-4 py-14 sm:px-8">
      <div className="mx-auto max-w-6xl border-b border-border pb-4">
        <span className="font-display text-xs uppercase tracking-[0.3em] text-accent">Gallery</span>
        <h2 className="mt-1 font-display text-3xl font-bold uppercase text-white sm:text-5xl">
          Game Day Shots
        </h2>
      </div>
      <div className="mx-auto mt-8 max-w-6xl">{children}</div>
    </section>
  );
}

export function BasketballUploadCta({ onOpenUpload }: ThemeComponentProps & { onOpenUpload: () => void }) {
  return (
    <button
      onClick={onOpenUpload}
      className="fixed bottom-6 right-6 z-40 rounded-theme border-2 border-accent bg-black px-6 py-3 font-display text-sm font-bold uppercase tracking-widest text-accent shadow-theme transition hover:bg-accent hover:text-accentContrast"
    >
      Upload Your Shots
    </button>
  );
}
