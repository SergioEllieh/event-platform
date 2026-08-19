"use client";

import { useState } from "react";
import { toast } from "sonner";
import type { EventSettingsRow } from "@/lib/types/database";

const TOGGLES: { key: keyof EventSettingsRow; label: string; hint?: string }[] = [
  { key: "allow_uploads", label: "Allow guest uploads" },
  { key: "allow_photos", label: "Allow photo uploads" },
  { key: "allow_videos", label: "Allow video uploads" },
  { key: "require_approval", label: "Require approval before publishing", hint: "Pending uploads wait in Media until you approve them" },
  { key: "allow_uploader_name", label: "Ask guests for their name" },
  { key: "show_uploader_names", label: "Show uploader names publicly" },
  { key: "allow_downloads", label: "Allow media downloads" },
  { key: "gallery_enabled", label: "Enable public gallery" },
];

export function SettingsForm({ eventId, settings }: { eventId: string; settings: EventSettingsRow }) {
  const [form, setForm] = useState(settings);
  const [saving, setSaving] = useState(false);

  async function save(next: typeof form) {
    setSaving(true);
    const res = await fetch(`/api/admin/events/${eventId}/settings`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(next),
    });
    setSaving(false);
    if (res.ok) toast.success("Settings saved");
    else toast.error("Failed to save");
  }

  return (
    <div className="max-w-lg space-y-1">
      {TOGGLES.map((toggle) => (
        <label
          key={toggle.key}
          className="flex items-center justify-between gap-4 rounded-theme border-b border-border py-3"
        >
          <span>
            <span className="block text-sm text-ink">{toggle.label}</span>
            {toggle.hint && <span className="block text-xs text-inkMuted">{toggle.hint}</span>}
          </span>
          <input
            type="checkbox"
            checked={Boolean(form[toggle.key])}
            disabled={saving}
            onChange={(e) => {
              const next = { ...form, [toggle.key]: e.target.checked };
              setForm(next);
              save(next);
            }}
            className="h-5 w-5 accent-accent"
          />
        </label>
      ))}
    </div>
  );
}
