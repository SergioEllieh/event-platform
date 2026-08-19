import { NextRequest, NextResponse } from "next/server";
import { generateQrSvg } from "@/lib/qr";

/** GET /api/admin/events/qr-svg?url=... — no auth check needed beyond
 *  "you already know the event URL you're asking to encode"; this endpoint
 *  doesn't read or write any event data, it just renders whatever URL is
 *  passed. Called from the admin QR page, which is itself auth-gated. */
export async function GET(req: NextRequest) {
  const url = new URL(req.url).searchParams.get("url");
  if (!url) return NextResponse.json({ error: "Missing url" }, { status: 400 });

  const svg = await generateQrSvg(url);
  return new NextResponse(svg, {
    headers: {
      "Content-Type": "image/svg+xml",
      "Content-Disposition": 'attachment; filename="event-qr.svg"',
    },
  });
}
