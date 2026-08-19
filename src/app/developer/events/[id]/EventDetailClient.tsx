"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import type { EventRow } from "@/lib/types/database";

const THEMES = [
  { key: "wedding", label: "Wedding" },
  { key: "engagement", label: "Engagement" },
  { key: "birthday", label: "Birthday" },
  { key: "basketball", label: "Basketball / Sports" },
];

interface AdminRow {
  id: string;
  disabled: boolean;
  profiles: { email: string; display_name: string | null } | null;
}

export function EventDetailClient({ event: initialEvent }: { event: EventRow }) {
  const router = useRouter();
  const [event, setEvent] = useState(initialEvent);
  const [admins, setAdmins] = useState<AdminRow[]>([]);
  const [newAdminEmail, setNewAdminEmail] = useState("");
  const [savingField, setSavingField] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/developer/events/${event.id}/admins`)
      .then((r) => r.json())
      .then((d) => setAdmins(d.admins ?? []))
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function patchEvent(payload: Record<string, unknown>, fieldKey: string) {
    setSavingField(fieldKey);
    const res = await fetch(`/api/developer/events/${event.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    setSavingField(null);
    if (res.ok) {
      const { event: updated } = await res.json();
      setEvent(updated);
      toast.success("Saved");
    } else {
      toast.error("Failed to save");
    }
  }

  async function addAdmin() {
    if (!newAdminEmail.trim()) return;
    const res = await fetch(`/api/developer/events/${event.id}/admins`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: newAdminEmail.trim() }),
    });
    if (res.ok) {
      setNewAdminEmail("");
      const d = await fetch(`/api/developer/events/${event.id}/admins`).then((r) => r.json());
      setAdmins(d.admins ?? []);
      toast.success("Admin assigned");
    } else {
      const data = await res.json().catch(() => ({}));
      toast.error(data.error ?? "Failed to assign admin");
    }
  }

  async function toggleAdmin(adminRowId: string, disabled: boolean) {
    await fetch(`/api/developer/events/${event.id}/admins`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ adminRowId, disabled }),
    });
    const d = await fetch(`/api/developer/events/${event.id}/admins`).then((r) => r.json());
    setAdmins(d.admins ?? []);
  }

  async function handleDelete() {
    if (!confirm(`Delete "${event.name}" permanently? This removes all photos, videos, and settings.`)) return;
    const res = await fetch(`/api/developer/events/${event.id}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("Event deleted");
      router.push("/developer/events");
    } else {
      toast.error("Failed to delete");
    }
  }

  return (
    <div className="max-w-2xl space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">{event.name}</h1>
          <p className="mt-1 text-sm text-white/50">/event/{event.slug}</p>
        </div>
        <a
          href={`/admin/events/${event.id}`}
          className="rounded-lg border border-white/15 px-4 py-2 text-sm hover:border-white/30"
        >
          Open Admin Dashboard ↗
        </a>
      </div>

      {/* Theme -- developer-only control */}
      <section>
        <h2 className="text-sm font-medium text-white/70">Theme</h2>
        <p className="mb-2 text-xs text-white/40">
          Changing the theme only swaps presentation — photos, videos, uploads, and admin access
          are untouched.
        </p>
        <div className="grid grid-cols-2 gap-3">
          {THEMES.map((t) => (
            <button
              key={t.key}
              onClick={() => patchEvent({ theme_key: t.key }, "theme_key")}
              disabled={savingField === "theme_key"}
              className={`rounded-lg border p-3 text-left text-sm transition ${
                event.theme_key === t.key ? "border-orange-500 bg-orange-500/10" : "border-white/15 hover:border-white/30"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </section>

      {/* Lifecycle */}
      <section>
        <h2 className="text-sm font-medium text-white/70">Status</h2>
        <div className="mt-2 flex gap-2">
          {["draft", "active", "archived"].map((s) => (
            <button
              key={s}
              onClick={() => patchEvent({ status: s }, "status")}
              disabled={savingField === "status"}
              className={`rounded-lg border px-4 py-2 text-sm capitalize transition ${
                event.status === s ? "border-orange-500 bg-orange-500/10" : "border-white/15 hover:border-white/30"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </section>

      {/* Admin assignment */}
      <section>
        <h2 className="text-sm font-medium text-white/70">Event Admins</h2>
        <p className="mb-2 text-xs text-white/40">
          Assign by email — they must have signed in to /admin at least once so their profile
          exists.
        </p>
        <div className="space-y-2">
          {admins.map((a) => (
            <div key={a.id} className="flex items-center justify-between rounded-lg border border-white/10 px-3 py-2 text-sm">
              <span>{a.profiles?.email ?? "Unknown"}</span>
              <button
                onClick={() => toggleAdmin(a.id, !a.disabled)}
                className={`text-xs ${a.disabled ? "text-green-400" : "text-red-400"}`}
              >
                {a.disabled ? "Enable" : "Disable"}
              </button>
            </div>
          ))}
          {admins.length === 0 && <p className="text-sm text-white/40">No admins assigned yet.</p>}
        </div>
        <div className="mt-3 flex gap-2">
          <input
            value={newAdminEmail}
            onChange={(e) => setNewAdminEmail(e.target.value)}
            placeholder="admin@example.com"
            className="flex-1 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm"
          />
          <button onClick={addAdmin} className="rounded-lg bg-orange-500 px-4 py-2 text-sm font-medium text-black">
            Assign
          </button>
        </div>
      </section>

      <section className="border-t border-white/10 pt-6">
        <button onClick={handleDelete} className="rounded-lg border border-red-500/50 px-4 py-2 text-sm text-red-400 hover:bg-red-500/10">
          Delete Event Permanently
        </button>
      </section>
    </div>
  );
}
