import type { ThemeComponentProps } from "../types";

export function BirthdayGallerySection({ children }: ThemeComponentProps & { children: React.ReactNode }) {
  return (
    <section className="bg-base px-4 py-14 sm:px-8">
      <div className="mx-auto max-w-5xl text-center">
        <h2 className="font-display text-3xl text-ink sm:text-5xl">🎂 The Party Feed</h2>
        <p className="mt-1 text-sm text-inkMuted">Every photo everyone's shared, all in one place</p>
      </div>
      <div className="mx-auto mt-8 max-w-6xl">{children}</div>
    </section>
  );
}

export function BirthdayUploadCta({ onOpenUpload }: ThemeComponentProps & { onOpenUpload: () => void }) {
  return (
    <button
      onClick={onOpenUpload}
      className="fixed bottom-6 left-1/2 z-40 -translate-x-1/2 rounded-theme bg-accent px-7 py-4 font-display text-base text-accentContrast shadow-theme transition hover:scale-105"
    >
      🎉 Add Your Photos
    </button>
  );
}
