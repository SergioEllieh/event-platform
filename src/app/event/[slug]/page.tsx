import { notFound } from "next/navigation";
import { getPublicEventBySlug } from "@/lib/events";
import { getTheme } from "@/themes/registry";
import { EventPageClient } from "./EventPageClient";

export default async function EventPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const event = await getPublicEventBySlug(slug);
  if (!event) notFound();

  const theme = getTheme(event.themeKey);

  return (
    <div data-theme={event.themeKey} className="min-h-screen bg-base font-body">
      <EventPageClient event={event} theme={theme} />
    </div>
  );
}
