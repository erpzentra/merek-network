import { NextRequest, NextResponse } from "next/server";
import { ambilHtmlLanding, suntikLanding } from "@/lib/landing";
import { slugUntukHost } from "@/lib/landing-peta";

// Hanya dicapai lewat penulisan ulang `/` oleh middleware. Akses langsung hanya dilayani bila slug-nya memang milik host
// itu, supaya satu isi tidak muncul di banyak alamat (konten ganda) dan host asing tidak bisa memintanya.
export async function GET(req: NextRequest, ctx: { params: Promise<{ slug: string }> }) {
  const { slug } = await ctx.params;
  const host = req.headers.get("host") ?? "";
  if (slugUntukHost(host) !== slug) return new NextResponse("Not found", { status: 404 });

  const html = await ambilHtmlLanding(slug);
  if (!html) return new NextResponse("Not found", { status: 404 });

  return new NextResponse(suntikLanding(html, slug, host), {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, max-age=300, s-maxage=300",
      Vary: "Host",
    },
  });
}
