import { getEventById } from "@/lib/events";
import { createAdminClient } from "@/lib/supabase/admin";
import { eventPublicUrl } from "@/lib/qr";

export default async function EventDashboardPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const event = await getEventById(id);
  if (!event) return null;

  const admin = createAdminClient();
  const { count: photoCount } = await admin
    .from("media")
    .select("*", { count: "exact", head: true })
    .eq("event_id", id)
    .eq("type", "photo");
  const { count: videoCount } = await admin
    .from("media")
    .select("*", { count: "exact", head: true })
    .eq("event_id", id)
    .eq("type", "video");
  const { count: pendingCount } = await admin
    .from("media")
    .select("*", { count: "exact", head: true })
    .eq("event_id", id)
    .eq("status", "pending");

  const stats = [
    { label: "Event Type", value: event.event_type },
    { label: "Status", value: event.status },
    { label: "Photos", value: photoCount ?? 0 },
    { label: "Videos", value: videoCount ?? 0 },
    { label: "Pending Review", value: pendingCount ?? 0 },
    { label: "Event Date", value: event.event_date ?? "—" },
  ];

  return (
    <div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        {stats.map((s) => (
          <div key={s.label} className="rounded-theme border border-border bg-surface p-4">
            <p className="text-xs uppercase tracking-wide text-inkMuted">{s.label}</p>
            <p className="mt-1 text-xl font-semibold capitalize text-ink">{s.value}</p>
          </div>
        ))}
      </div>

      {(pendingCount ?? 0) > 0 && (
        <div className="mt-4 rounded-theme border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
          {pendingCount} upload{pendingCount === 1 ? "" : "s"} waiting for approval —{" "}
          <a href={`/admin/events/${id}/media?status=pending`} className="font-medium underline">
            review now
          </a>
        </div>
      )}

      <div className="mt-6 rounded-theme border border-border bg-surface p-4">
        <p className="text-xs uppercase tracking-wide text-inkMuted">Public URL</p>
        <p className="mt-1 break-all text-sm text-ink">{eventPublicUrl(event.slug)}</p>
      </div>
    </div>
  );
}
