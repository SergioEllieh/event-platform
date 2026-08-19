import Link from "next/link";
import { notFound } from "next/navigation";
import { requireEventAccess, AuthError } from "@/lib/auth/roles";
import { getEventById } from "@/lib/events";

const TABS = [
  { href: "", label: "Dashboard" },
  { href: "/edit", label: "Edit Event" },
  { href: "/media", label: "Media" },
  { href: "/qr", label: "QR Code" },
  { href: "/settings", label: "Settings" },
];

export default async function EventAdminLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  try {
    await requireEventAccess(id);
  } catch (err) {
    if (err instanceof AuthError && err.status === 401) notFound();
    notFound();
  }

  const event = await getEventById(id);
  if (!event) notFound();

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold text-ink">{event.name}</h1>
        <a
          href={`/event/${event.slug}`}
          target="_blank"
          rel="noreferrer"
          className="text-sm text-accent hover:underline"
        >
          View public page ↗
        </a>
      </div>

      <nav className="mt-4 flex gap-1 border-b border-border">
        {TABS.map((tab) => (
          <Link
            key={tab.href}
            href={`/admin/events/${id}${tab.href}`}
            className="rounded-t-theme px-4 py-2 text-sm text-inkMuted hover:bg-surfaceMuted hover:text-ink"
          >
            {tab.label}
          </Link>
        ))}
      </nav>

      <div className="mt-6">{children}</div>
    </div>
  );
}
