import type { ThemeComponentProps } from "../types";

export function BirthdayHero({ event }: ThemeComponentProps) {
  const date = event.eventDate
    ? new Date(event.eventDate).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" })
    : null;

  return (
    <section className="relative flex min-h-[80vh] flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-accent/20 via-base to-surfaceMuted px-6 text-center">
      <div className="absolute inset-x-0 top-0 flex justify-center gap-3 pt-6 text-3xl">
        🎉 🎈 🎊
      </div>
      {event.heroImageUrl && (
        <div className="relative z-10 mb-6 h-40 w-40 overflow-hidden rounded-full border-4 border-accent shadow-theme sm:h-56 sm:w-56">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={event.heroImageUrl} alt={event.name} className="h-full w-full object-cover" />
        </div>
      )}
      <h1 className="relative z-10 font-display text-4xl text-ink sm:text-6xl">{event.name}</h1>
      <div className="relative z-10 mt-3 flex flex-wrap items-center justify-center gap-3 text-ink-muted">
        {date && (
          <span className="rounded-full bg-surface px-4 py-1 text-sm font-semibold text-ink shadow-theme">
            {date}
          </span>
        )}
        {event.location && (
          <span className="rounded-full bg-surface px-4 py-1 text-sm font-semibold text-ink shadow-theme">
            {event.location}
          </span>
        )}
      </div>
    </section>
  );
}
