import { redirect } from "next/navigation";
import Link from "next/link";
import { requireDeveloper, AuthError } from "@/lib/auth/roles";

/** Deliberately a separate layout tree from /admin, per spec ("must NOT
 *  simply be another tab inside /admin"). requireDeveloper throws for any
 *  non-developer, including a signed-in event_admin -- there is no
 *  frontend-only hiding involved. */
export default async function DeveloperLayout({ children }: { children: React.ReactNode }) {
  try {
    await requireDeveloper();
  } catch (err) {
    if (err instanceof AuthError) redirect(err.status === 401 ? "/login" : "/admin");
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-[#0b0d10] text-white">
      <header className="border-b border-white/10 bg-[#111318] px-6 py-4">
        <div className="mx-auto flex max-w-6xl items-center gap-6">
          <Link href="/developer" className="font-semibold tracking-tight">
            EventShare <span className="text-orange-500">Platform</span>
          </Link>
          <nav className="flex gap-4 text-sm text-white/60">
            <Link href="/developer" className="hover:text-white">
              Overview
            </Link>
            <Link href="/developer/events" className="hover:text-white">
              Events
            </Link>
            <Link href="/developer/events/new" className="hover:text-white">
              Create Event
            </Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-6 py-8">{children}</main>
    </div>
  );
}
