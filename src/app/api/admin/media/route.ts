import { NextRequest, NextResponse } from "next/server";
import { requireEventAccess } from "@/lib/auth/roles";
import { createAdminClient } from "@/lib/supabase/admin";
import { MEDIA_BUCKET } from "@/lib/storage";
import type { MediaRow } from "@/lib/types/database";

/** POST /api/admin/media — body: { ids: string[], action: "delete" |
 *  "approve" | "reject" }. Every id's event_id is resolved and access
 *  re-checked individually so a caller cannot bulk-act across events they
 *  don't administer just because one id in the batch is theirs. */
export async function POST(req: NextRequest) {
  const body = await req.json();
  const ids: string[] = Array.isArray(body.ids) ? body.ids : [];
  const action: string = body.action;

  if (ids.length === 0 || !["delete", "approve", "reject"].includes(action)) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const admin = createAdminClient();
  const { data: rows } = await admin.from("media").select("*").in("id", ids);
  const items = (rows ?? []) as MediaRow[];

  const results: { id: string; ok: boolean; error?: string }[] = [];

  for (const item of items) {
    try {
      await requireEventAccess(item.event_id);

      if (action === "delete") {
        await admin.storage
          .from(MEDIA_BUCKET)
          .remove([item.storage_path, ...(item.thumbnail_path ? [item.thumbnail_path] : [])]);
        const { error } = await admin.from("media").delete().eq("id", item.id);
        if (error) throw new Error(error.message);
      } else {
        const { error } = await admin
          .from("media")
          .update({ status: action === "approve" ? "approved" : "rejected" })
          .eq("id", item.id);
        if (error) throw new Error(error.message);
      }
      results.push({ id: item.id, ok: true });
    } catch (err) {
      results.push({ id: item.id, ok: false, error: err instanceof Error ? err.message : "Failed" });
    }
  }

  return NextResponse.json({ results });
}
