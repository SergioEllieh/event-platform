"use client";

import { useEffect, useState, useCallback } from "react";
import { toast } from "sonner";
import { Check, X, Trash2, Star } from "lucide-react";

interface MediaItem {
  id: string;
  type: "photo" | "video";
  status: "pending" | "approved" | "rejected";
  featured: boolean;
  uploader_name: string | null;
  created_at: string;
  url: string;
  thumbnailUrl: string | null;
}

export function MediaManager({ eventId, initialStatus }: { eventId: string; initialStatus?: string }) {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [status, setStatus] = useState(initialStatus ?? "");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (status) params.set("status", status);
    if (search) params.set("search", search);
    const res = await fetch(`/api/admin/events/${eventId}/media?${params.toString()}`);
    if (res.ok) {
      const data = await res.json();
      setItems(data.items);
    }
    setLoading(false);
  }, [eventId, status, search]);

  useEffect(() => {
    load();
  }, [load]);

  function toggleSelect(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async function bulkAction(action: "delete" | "approve" | "reject") {
    if (selected.size === 0) return;
    if (action === "delete" && !confirm(`Delete ${selected.size} item(s)? This can't be undone.`)) return;

    const res = await fetch("/api/admin/media", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids: Array.from(selected), action }),
    });
    if (res.ok) {
      toast.success("Done");
      setSelected(new Set());
      load();
    } else {
      toast.error("Some actions failed");
    }
  }

  async function singleAction(id: string, action: "approve" | "reject" | "feature" | "delete") {
    if (action === "delete") {
      await fetch(`/api/admin/media/${id}`, { method: "DELETE" });
    } else if (action === "feature") {
      const item = items.find((i) => i.id === id);
      await fetch(`/api/admin/media/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ featured: !item?.featured }),
      });
    } else {
      await fetch(`/api/admin/media/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: action === "approve" ? "approved" : "rejected" }),
      });
    }
    load();
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="rounded-theme border border-border bg-surface px-3 py-2 text-sm text-ink"
        >
          <option value="">All statuses</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by uploader name"
          className="rounded-theme border border-border bg-surface px-3 py-2 text-sm text-ink"
        />
        {selected.size > 0 && (
          <div className="ml-auto flex gap-2">
            <button onClick={() => bulkAction("approve")} className="rounded-theme bg-green-600 px-3 py-2 text-xs text-white">
              Approve ({selected.size})
            </button>
            <button onClick={() => bulkAction("reject")} className="rounded-theme bg-amber-600 px-3 py-2 text-xs text-white">
              Reject
            </button>
            <button onClick={() => bulkAction("delete")} className="rounded-theme bg-red-600 px-3 py-2 text-xs text-white">
              Delete
            </button>
          </div>
        )}
      </div>

      {loading ? (
        <p className="mt-8 text-center text-sm text-inkMuted">Loading…</p>
      ) : items.length === 0 ? (
        <p className="mt-8 text-center text-sm text-inkMuted">No media matches these filters.</p>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-5">
          {items.map((item) => (
            <div
              key={item.id}
              className={`relative overflow-hidden rounded-theme border-2 ${
                selected.has(item.id) ? "border-accent" : "border-transparent"
              }`}
            >
              <button className="absolute left-1 top-1 z-10" onClick={() => toggleSelect(item.id)}>
                <span
                  className={`block h-5 w-5 rounded border-2 ${
                    selected.has(item.id) ? "border-accent bg-accent" : "border-white bg-black/30"
                  }`}
                />
              </button>
              <span className="absolute right-1 top-1 z-10 rounded bg-black/60 px-1.5 py-0.5 text-[10px] capitalize text-white">
                {item.status}
              </span>
              {item.type === "photo" ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={item.thumbnailUrl ?? item.url} alt="" className="aspect-square w-full object-cover" />
              ) : (
                <video src={item.url} className="aspect-square w-full object-cover" muted />
              )}
              <div className="flex items-center justify-between gap-1 bg-surface p-1.5">
                {item.status !== "approved" && (
                  <button onClick={() => singleAction(item.id, "approve")} title="Approve">
                    <Check className="h-4 w-4 text-green-600" />
                  </button>
                )}
                {item.status !== "rejected" && (
                  <button onClick={() => singleAction(item.id, "reject")} title="Reject">
                    <X className="h-4 w-4 text-amber-600" />
                  </button>
                )}
                <button onClick={() => singleAction(item.id, "feature")} title="Feature">
                  <Star className={`h-4 w-4 ${item.featured ? "fill-accent text-accent" : "text-inkMuted"}`} />
                </button>
                <button onClick={() => singleAction(item.id, "delete")} title="Delete">
                  <Trash2 className="h-4 w-4 text-red-600" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
