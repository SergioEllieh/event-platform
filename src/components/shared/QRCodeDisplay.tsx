"use client";

interface Props {
  pngDataUrl: string;
  eventUrl: string;
}

/** Renders a generated QR (PNG data URL from src/lib/qr.ts) plus
 *  download/print/copy actions. Used on the admin QR page. */
export function QRCodeDisplay({ pngDataUrl, eventUrl }: Props) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-theme border border-border bg-surface p-8">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={pngDataUrl} alt="Event QR code" className="h-56 w-56" />
      <p className="break-all text-center text-sm text-inkMuted">{eventUrl}</p>
      <div className="flex flex-wrap justify-center gap-2">
        <a
          href={pngDataUrl}
          download="event-qr.png"
          className="rounded-theme bg-accent px-4 py-2 text-sm text-accentContrast"
        >
          Download PNG
        </a>
        <a
          href={`/api/admin/events/qr-svg?url=${encodeURIComponent(eventUrl)}`}
          download="event-qr.svg"
          className="rounded-theme border border-border px-4 py-2 text-sm text-ink"
        >
          Download SVG
        </a>
        <button
          onClick={() => {
            navigator.clipboard.writeText(eventUrl);
          }}
          className="rounded-theme border border-border px-4 py-2 text-sm text-ink"
        >
          Copy URL
        </button>
        <button
          onClick={() => window.print()}
          className="rounded-theme border border-border px-4 py-2 text-sm text-ink"
        >
          Print
        </button>
      </div>
    </div>
  );
}
