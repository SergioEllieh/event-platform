import type { ThemeComponentProps } from "../types";

export function WeddingHero({ event }: ThemeComponentProps) {
  const date = event.eventDate
    ? new Date(event.eventDate).toLocaleDateString(undefined, {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : null;

  return (
    <section className="relative flex min-h-[92vh] flex-col items-center justify-center overflow-hidden bg-base px-6 text-center">
      {event.heroImageUrl && (
        <div
          className="absolute inset-0 bg-cover bg-center opacity-90"
          style={{ backgroundImage: `url(${event.heroImageUrl})` }}
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-black/20 to-black/50" />

      <div className="relative z-10 flex flex-col items-center gap-5 text-white">
        <span className="text-xs uppercase tracking-[0.35em] text-white/80">
          Together with our families
        </span>
        <h1 className="font-display text-5xl leading-tight tracking-wide sm:text-7xl">
          {event.name}
        </h1>
        {date && <p className="text-lg tracking-[0.2em] text-white/90 sm:text-xl">{date}</p>}
        {event.location && <p className="text-sm text-white/75 sm:text-base">{event.location}</p>}
        {event.description && (
          <p className="mt-4 max-w-md text-sm font-light italic text-white/85 sm:text-base">
            {event.description}
          </p>
        )}
      </div>
    </section>
  );
}
