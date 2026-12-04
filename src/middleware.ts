import { NextRequest, NextResponse } from "next/server";
import { getBrandByHost } from "@/lib/brands";
import { slugUntukHost } from "@/lib/landing-peta";

export function middleware(req: NextRequest) {
  const host = req.headers.get("host") ?? "";
  const brand = getBrandByHost(host);

  // `/` domain yang terdaftar di landing-peta.json menampilkan landing page layanannya (src/app/lp/[slug]/route.ts).
  // Hanya `/` dan hanya host yang persis cocok; subhalaman lama dan host lain tidak berubah.
  const slug = req.nextUrl.pathname === "/" ? slugUntukHost(host) : null;
  if (slug) {
    const url = req.nextUrl.clone();
    url.pathname = `/lp/${slug}`;
    const tulis = NextResponse.rewrite(url);
    tulis.headers.set("x-brand-id", brand.id);
    tulis.headers.set("x-brand-host", host);
    return tulis;
  }

  const res = NextResponse.next();
  res.headers.set("x-brand-id", brand.id);
  res.headers.set("x-brand-host", host);
  return res;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|api/).*)"],
};
