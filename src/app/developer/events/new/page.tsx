"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

const THEMES = [
  { key: "wedding", label: "Wedding", blurb: "Ivory / gold, romantic & luxury" },
  { key: "engagement", label: "Engagement", blurb: "Champagne / blush, modern & sophisticated" },
  { key: "birthday", label: "Birthday", blurb: "Colorful, playful, celebratory" },
  { key: "basketball", label: "Basketball / Sports", blurb: "Dark, athletic, scoreboard-inspired" },
];

const EVENT_TYPES = ["wedding", "engagement", "birthday", "sports", "other"];

export default function CreateEventPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [eventType, setEventType] = useState("wedding");
  const [themeKey, setThemeKey] = useState("wedding");
  const [eventDate, setEventDate] = useState("");
  const [status, setStatus] = useState<"draft" | "active">("draft");
  const [requireApproval, setRequireApproval] = useState(false);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const res = await fetch("/api/developer/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        slug: slug || undefined,
        eventType,
        themeKey,
        eventDate: eventDate || null,
        status,
        requireApproval,
      }),
    });
    setSaving(false);

    if (res.ok) {
      const { event } = await res.json();
      toast.success("Event created");
      router.push(`/developer/events/${event.id}`);
    } else {
      const data = await res.json().catch(() => ({}));
      toast.error(typeof data.error === "string" ? data.error : "Failed to create event");
    }
  }

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-semibold">Create Event</h1>

      <form onSubmit={handleSubmit} className="mt-6 space-y-6">
        <div>
          <label className="block text-sm text-white/70">Event Name</label>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nemer & Thouraya"
            className="mt-1 w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm outline-none focus:border-orange-500"
          />
        </div>

        <div>
          <label className="block text-sm text-white/70">Slug (optional — auto-generated if left blank)</label>
          <input
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            placeholder="sergio-and-maria"
            className="mt-1 w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm outline-none focus:border-orange-500"
          />
        </div>

        <div>
          <label className="block text-sm text-white/70">Event Category</label>
          <select
            value={eventType}
            onChange={(e) => setEventType(e.target.value)}
            className="mt-1 w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm capitalize"
          >
            {EVENT_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm text-white/70">
            Theme <span className="text-orange-400">— developer-only, event admin can never change this</span>
          </label>
          <div className="mt-2 grid grid-cols-2 gap-3">
            {THEMES.map((t) => (
              <button
                type="button"
                key={t.key}
                onClick={() => setThemeKey(t.key)}
                className={`rounded-lg border p-4 text-left transition ${
                  themeKey === t.key ? "border-orange-500 bg-orange-500/10" : "border-white/15 hover:border-white/30"
                }`}
              >
                <p className="font-medium">{t.label}</p>
                <p className="mt-0.5 text-xs text-white/50">{t.blurb}</p>
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-white/70">Event Date</label>
            <input
              type="date"
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              className="mt-1 w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm text-white/70">Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as "draft" | "active")}
              className="mt-1 w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm capitalize"
            >
              <option value="draft">Draft (not publicly visible)</option>
              <option value="active">Active</option>
            </select>
          </div>
        </div>

        <label className="flex items-center gap-2 text-sm text-white/70">
          <input
            type="checkbox"
            checked={requireApproval}
            onChange={(e) => setRequireApproval(e.target.checked)}
            className="h-4 w-4 accent-orange-500"
          />
          Require admin approval before guest uploads appear publicly
        </label>

        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-orange-500 px-6 py-2.5 text-sm font-semibold text-black disabled:opacity-50"
        >
          {saving ? "Creating…" : "Create Event"}
        </button>
      </form>
    </div>
  );
}
