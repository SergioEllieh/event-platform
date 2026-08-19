import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentProfile } from "@/lib/auth/roles";

/** /admin's own layout only verifies "is someone signed in" -- the actual
 *  per-event authorization happens one level down in
 *  /admin/events/[id]/layout.tsx via requireEventAccess, since a
 *  developer can also land here and should see every event, not be
 *  scoped to one. */
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");

  return (
    <div className="min-h-screen bg-base">
      <header className="border-b border-border bg-surface px-6 py-4">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <Link href="/admin" className="font-semibold text-ink">
            EventShare Admin
          </Link>
          <span className="text-sm text-inkMuted">{profile.email}</span>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-6 py-8">{children}</main>
    </div>
  );
}
