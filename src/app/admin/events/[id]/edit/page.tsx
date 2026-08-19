import { getEventById } from "@/lib/events";
import { EditEventForm } from "./EditEventForm";

export default async function EditEventPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const event = await getEventById(id);
  if (!event) return null;
  return <EditEventForm event={event} />;
}
