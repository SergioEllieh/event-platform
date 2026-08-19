import { NextRequest, NextResponse } from "next/server";
import { requireEventAccess, AuthError } from "@/lib/auth/roles";
import { createAdminClient } from "@/lib/supabase/admin";
import { publicMediaUrl } from "@/lib/storage";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    await requireEventAccess(id);

    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status"); // pending | approved | rejected | null (all)
    const type = searchParams.get("type"); // photo | video | null
    const search = searchParams.get("search");
    const sort = searchParams.get("sort") === "oldest" ? true : false;

    const admin = createAdminClient();
    let query = admin.from("media").select("*").eq("event_id", id);
    if (status) query = query.eq("status", status);
    if (type) query = query.eq("type", type);
    if (search) query = query.ilike("uploader_name", `%${search}%`);
    query = query.order("created_at", { ascending: sort });

    const { data, error } = await query;
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    const items = (data ?? []).map((row) => ({
      ...row,
      url: publicMediaUrl(row.storage_path),
      thumbnailUrl: publicMediaUrl(row.thumbnail_path),
    }));

    return NextResponse.json({ items });
  } catch (err) {
    if (err instanceof AuthError) return NextResponse.json({ error: err.message }, { status: err.status });
    return NextResponse.json({ error: "Unexpected error" }, { status: 500 });
  }
}
