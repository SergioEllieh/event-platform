import Link from "next/link";
import { createAdminClient } from "@/lib/supabase/admin";
import type { EventRow } from "@/lib/types/database";

export default async function DeveloperOverviewPage() {
  const admin = createAdminClient();
  const { data: eventsData } = await admin.from("events").select("*").order("created_at", { ascending: false });
  const events = (eventsData ?? []) as EventRow[];

  const { count: totalPhotos } = await admin.from("media").select("*", { count: "exact", head: true }).eq("type", "photo");
  const { count: totalVideos } = await admin.from("media").select("*", { count: "exact", head: true }).eq("type", "video");

  const byTheme = events.reduce<Record<string, number>>((acc, e) => {
    acc[e.theme_key] = (acc[e.theme_key] ?? 0) + 1;
    return acc;
  }, {});

  const cards = [
    { label: "Total Events", value: events.length },
    { label: "Active", value: events.filter((e) => e.status === "active").length },
    { label: "Draft", value: events.filter((e) => e.status === "draft").length },
    { label: "Archived", value: events.filter((e) => e.status === "archived").length },
    { label: "Photos", value: totalPhotos ?? 0 },
    { label: "Videos", value: totalVideos ?? 0 },
  ];

  return (
    <div>
      <h1 className="text-2xl font-semibold">Platform Overview</h1>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {cards.map((c) => (
          <div key={c.label} className="rounded-lg border border-white/10 bg-white/5 p-4">
            <p className="text-xs uppercase tracking-wide text-white/50">{c.label}</p>
            <p className="mt-1 text-2xl font-semibold">{c.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-lg border border-white/10 bg-white/5 p-4">
          <p className="mb-2 text-sm font-medium text-white/70">Events by Theme</p>
          {Object.entries(byTheme).map(([theme, count]) => (
            <div key={theme} className="flex justify-between border-b border-white/5 py-1.5 text-sm capitalize">
              <span>{theme}</span>
              <span className="text-white/60">{count}</span>
            </div>
          ))}
        </div>

        <div className="rounded-lg border border-white/10 bg-white/5 p-4">
          <p className="mb-2 text-sm font-medium text-white/70">Recent Events</p>
          {events.slice(0, 6).map((e) => (
            <Link
              key={e.id}
              href={`/developer/events/${e.id}`}
              className="flex justify-between border-b border-white/5 py-1.5 text-sm hover:text-orange-400"
            >
              <span>{e.name}</span>
              <span className="capitalize text-white/50">{e.status}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
