import { NextResponse } from "next/server";
import { requireDeveloper, AuthError } from "@/lib/auth/roles";
import { createAdminClient } from "@/lib/supabase/admin";
import type { EventRow } from "@/lib/types/database";

export async function GET() {
  try {
    await requireDeveloper();
    const admin = createAdminClient();

    const { data: events } = await admin.from("events").select("*");
    const rows = (events ?? []) as EventRow[];

    const byType = rows.reduce<Record<string, number>>((acc, e) => {
      acc[e.theme_key] = (acc[e.theme_key] ?? 0) + 1;
      return acc;
    }, {});

    const { count: totalPhotos } = await admin
      .from("media")
      .select("*", { count: "exact", head: true })
      .eq("type", "photo");
    const { count: totalVideos } = await admin
      .from("media")
      .select("*", { count: "exact", head: true })
      .eq("type", "video");

    const { data: recentMedia } = await admin
      .from("media")
      .select("id, event_id, type, created_at")
      .order("created_at", { ascending: false })
      .limit(10);

    return NextResponse.json({
      totalEvents: rows.length,
      activeEvents: rows.filter((e) => e.status === "active").length,
      inactiveEvents: rows.filter((e) => e.status !== "active").length,
      eventsByTheme: byType,
      totalPhotos: totalPhotos ?? 0,
      totalVideos: totalVideos ?? 0,
      recentEvents: rows
        .slice()
        .sort((a, b) => b.created_at.localeCompare(a.created_at))
        .slice(0, 10),
      recentMedia: recentMedia ?? [],
    });
  } catch (err) {
    if (err instanceof AuthError) return NextResponse.json({ error: err.message }, { status: err.status });
    return NextResponse.json({ error: "Unexpected error" }, { status: 500 });
  }
}
