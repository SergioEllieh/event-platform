import { MediaManager } from "./MediaManager";

export default async function EventMediaPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ status?: string }>;
}) {
  const { id } = await params;
  const { status } = await searchParams;
  return <MediaManager eventId={id} initialStatus={status} />;
}
