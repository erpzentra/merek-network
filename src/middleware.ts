import { NextRequest, NextResponse } from "next/server";
import { getBrandByHost } from "@/lib/brands";
import { slugUntukHost } from "@/lib/landing-peta";

export function middleware(req: NextRequest) {
  const host = req.headers.get("host") ?? "";
  const brand = getBrandByHost(host);

  // http -> https. Hanya dari cf-visitor (skema asli pengunjung di Cloudflare): nginx edge selalu mengirim
  // x-forwarded-proto https, dan Next mengisinya sendiri bila kosong. Tanpa header itu (health check) tidak dialihkan.
  const hostname = host.split(":")[0];
  if (/"scheme"\s*:\s*"http"/.test(req.headers.get("cf-visitor") ?? "") && hostname !== "localhost" && hostname !== "127.0.0.1") {
    return NextResponse.redirect(`https://${hostname}${req.nextUrl.pathname}${req.nextUrl.search}`, 301);
  }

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
