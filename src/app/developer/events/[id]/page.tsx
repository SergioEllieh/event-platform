import { notFound } from "next/navigation";
import { getEventById } from "@/lib/events";
import { EventDetailClient } from "./EventDetailClient";

export default async function DeveloperEventDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const event = await getEventById(id);
  if (!event) notFound();
  return <EventDetailClient event={event} />;
}
