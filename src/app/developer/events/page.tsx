import Link from "next/link";
import { createAdminClient } from "@/lib/supabase/admin";
import type { EventRow } from "@/lib/types/database";

export default async function DeveloperEventsPage() {
  const admin = createAdminClient();
  const { data } = await admin.from("events").select("*").order("created_at", { ascending: false });
  const events = (data ?? []) as EventRow[];

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">All Events</h1>
        <Link href="/developer/events/new" className="rounded-lg bg-orange-500 px-4 py-2 text-sm font-medium text-black">
          + Create Event
        </Link>
      </div>

      <div className="mt-6 overflow-hidden rounded-lg border border-white/10">
        <table className="w-full text-sm">
          <thead className="bg-white/5 text-left text-white/50">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Slug</th>
              <th className="px-4 py-3">Theme</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Created</th>
            </tr>
          </thead>
          <tbody>
            {events.map((e) => (
              <tr key={e.id} className="border-t border-white/5 hover:bg-white/5">
                <td className="px-4 py-3">
                  <Link href={`/developer/events/${e.id}`} className="hover:text-orange-400">
                    {e.name}
                  </Link>
                </td>
                <td className="px-4 py-3 text-white/60">{e.slug}</td>
                <td className="px-4 py-3 capitalize text-white/60">{e.theme_key}</td>
                <td className="px-4 py-3 capitalize text-white/60">{e.status}</td>
                <td className="px-4 py-3 text-white/40">{new Date(e.created_at).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {events.length === 0 && <p className="p-6 text-center text-white/40">No events yet.</p>}
      </div>
    </div>
  );
}
