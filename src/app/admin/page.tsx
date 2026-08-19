import Link from "next/link";
import { getCurrentProfile } from "@/lib/auth/roles";
import { getAdminEventList } from "@/lib/events";

export default async function AdminIndexPage() {
  const profile = await getCurrentProfile();
  if (!profile) return null; // layout already redirects unauthenticated users

  const events = await getAdminEventList(profile.id, profile.role === "developer");

  if (events.length === 0) {
    return (
      <div className="rounded-theme border border-dashed border-border bg-surface p-10 text-center text-inkMuted">
        You&apos;re not assigned to any events yet. Ask your platform developer to add you as
        an event admin.
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold text-ink">Your Events</h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {events.map((event) => (
          <Link
            key={event.id}
            href={`/admin/events/${event.id}`}
            className="rounded-theme border border-border bg-surface p-5 transition hover:border-accent"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-medium text-ink">{event.name}</h2>
              <span className="rounded-full bg-surfaceMuted px-2 py-0.5 text-xs capitalize text-inkMuted">
                {event.status}
              </span>
            </div>
            <p className="mt-1 text-sm text-inkMuted">/event/{event.slug}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
