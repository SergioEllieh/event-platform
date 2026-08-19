import QRCode from "qrcode";

export function eventPublicUrl(slug: string): string {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "";
  return `${base.replace(/\/$/, "")}/event/${slug}`;
}

/** High-error-correction QR (level H) so print-scaled/decorated codes on
 *  invitations or posters still scan reliably -- reliability is prioritized
 *  over decoration per spec. */
export async function generateQrPngDataUrl(url: string): Promise<string> {
  return QRCode.toDataURL(url, {
    errorCorrectionLevel: "H",
    margin: 2,
    width: 1024,
  });
}

export async function generateQrSvg(url: string): Promise<string> {
  return QRCode.toString(url, {
    type: "svg",
    errorCorrectionLevel: "H",
    margin: 2,
  });
}
