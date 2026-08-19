"use client";

import { useState } from "react";
import { toast } from "sonner";
import type { EventRow } from "@/lib/types/database";

export function EditEventForm({ event }: { event: EventRow }) {
  const [form, setForm] = useState({
    name: event.name,
    subtitle: event.subtitle ?? "",
    event_date: event.event_date ?? "",
    event_time: event.event_time ?? "",
    location: event.location ?? "",
    description: event.description ?? "",
  });
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const res = await fetch(`/api/admin/events/${event.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setSaving(false);
    if (res.ok) toast.success("Event updated");
    else toast.error("Failed to save changes");
  }

  const field = (key: keyof typeof form, label: string, type: "text" | "date" | "time" | "textarea" = "text") => (
    <div>
      <label className="block text-sm font-medium text-ink">{label}</label>
      {type === "textarea" ? (
        <textarea
          value={form[key]}
          onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
          rows={3}
          className="mt-1 w-full rounded-theme border border-border bg-base px-3 py-2 text-sm text-ink outline-none focus:border-accent"
        />
      ) : (
        <input
          type={type}
          value={form[key]}
          onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
          className="mt-1 w-full rounded-theme border border-border bg-base px-3 py-2 text-sm text-ink outline-none focus:border-accent"
        />
      )}
    </div>
  );

  return (
    <form onSubmit={handleSubmit} className="max-w-xl space-y-4">
      <div className="rounded-theme border border-border bg-surfaceMuted p-3 text-xs text-inkMuted">
        Theme, slug, and status are managed by your platform developer and can&apos;t be
        changed here.
      </div>

      {field("name", "Event Name")}
      {field("subtitle", "Subtitle")}
      <div className="grid grid-cols-2 gap-4">
        {field("event_date", "Date", "date")}
        {field("event_time", "Time", "time")}
      </div>
      {field("location", "Location")}
      {field("description", "Description", "textarea")}

      <button
        type="submit"
        disabled={saving}
        className="rounded-theme bg-accent px-6 py-2.5 text-sm font-medium text-accentContrast disabled:opacity-50"
      >
        {saving ? "Saving…" : "Save Changes"}
      </button>
    </form>
  );
}
