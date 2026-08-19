import type { ThemeComponentProps } from "../types";

export function BasketballHero({ event }: ThemeComponentProps) {
  const date = event.eventDate
    ? new Date(event.eventDate).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" })
    : null;

  return (
    <section className="relative flex min-h-[90vh] flex-col justify-end overflow-hidden bg-base px-6 pb-14 sm:px-12">
      {event.heroImageUrl && (
        <div
          className="absolute inset-0 bg-cover bg-center grayscale-[15%]"
          style={{ backgroundImage: `url(${event.heroImageUrl})` }}
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-black/20" />
      <div className="absolute right-0 top-0 h-full w-1 bg-accent" />

      <div className="relative z-10 max-w-2xl">
        <span className="inline-block rounded-theme bg-accent px-3 py-1 font-display text-xs font-bold uppercase tracking-[0.2em] text-accentContrast">
          Live Coverage
        </span>
        <h1 className="mt-4 font-display text-5xl font-bold uppercase leading-none tracking-tight text-white sm:text-7xl">
          {event.name}
        </h1>
        <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 font-display text-sm uppercase tracking-wider text-ink-muted">
          {date && <span className="text-white">{date}</span>}
          {event.location && <span>{event.location}</span>}
        </div>
      </div>
    </section>
  );
}
