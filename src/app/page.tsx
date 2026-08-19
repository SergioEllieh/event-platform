import Link from "next/link";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-base px-6 text-center">
      <h1 className="text-3xl font-semibold text-ink">EventShare</h1>
      <p className="max-w-md text-inkMuted">
        Photo &amp; video sharing for weddings, birthdays, and sports events. Guests scan a QR
        code, view the gallery, and share their own moments — no account required.
      </p>
      <Link href="/login" className="mt-2 rounded-theme bg-accent px-6 py-2.5 text-sm font-medium text-accentContrast">
        Admin / Developer Sign In
      </Link>
    </div>
  );
}
