import type { ThemeComponentProps } from "../types";

export function EngagementHero({ event }: ThemeComponentProps) {
  const date = event.eventDate
    ? new Date(event.eventDate).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" })
    : null;

  return (
    <section className="relative flex min-h-[85vh] flex-col justify-end overflow-hidden bg-base px-6 pb-16 sm:px-12">
      {event.heroImageUrl && (
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${event.heroImageUrl})` }}
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
      <div className="relative z-10 max-w-lg text-white">
        <span className="text-xs uppercase tracking-[0.3em] text-white/80">We&apos;re Engaged</span>
        <h1 className="mt-3 font-display text-4xl sm:text-6xl">{event.name}</h1>
        <div className="mt-4 flex flex-wrap gap-4 text-sm text-white/85">
          {date && <span>{date}</span>}
          {event.location && <span>{event.location}</span>}
        </div>
      </div>
    </section>
  );
}
