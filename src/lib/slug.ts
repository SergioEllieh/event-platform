import { createAdminClient } from "@/lib/supabase/admin";

/** Same normalization rules as the reference repo's guest invite_slug:
 *  lowercase, separators -> "-", "&" -> "and", strip unsafe chars, collapse
 *  duplicate hyphens, trim. Applied here to event names/slugs instead of
 *  guest names. */
export function normalizeSlug(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Ensures uniqueness the same way the reference repo handles guest slug
 *  collisions: append -2, -3, ... until free. Only ever called from
 *  developer-only event creation. */
export async function generateUniqueEventSlug(base: string): Promise<string> {
  const admin = createAdminClient();
  const root = normalizeSlug(base) || "event";
  let candidate = root;
  let suffix = 2;

  // eslint-disable-next-line no-constant-condition
  while (true) {
    const { data } = await admin
      .from("events")
      .select("id")
      .eq("slug", candidate)
      .maybeSingle();
    if (!data) return candidate;
    candidate = `${root}-${suffix}`;
    suffix += 1;
  }
}
