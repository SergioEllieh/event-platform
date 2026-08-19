import { getEventById } from "@/lib/events";
import { eventPublicUrl, generateQrPngDataUrl } from "@/lib/qr";
import { QRCodeDisplay } from "@/components/shared/QRCodeDisplay";

export default async function EventQrPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const event = await getEventById(id);
  if (!event) return null;

  const url = eventPublicUrl(event.slug);
  const png = await generateQrPngDataUrl(url);

  return (
    <div className="max-w-md">
      <p className="mb-4 text-sm text-inkMuted">
        Print this on table cards, invitations, or entrance signage. High error-correction is
        used so decorated/printed copies still scan reliably.
      </p>
      <QRCodeDisplay pngDataUrl={png} eventUrl={url} />
    </div>
  );
}
