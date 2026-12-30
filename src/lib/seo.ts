// Metadata dan data terstruktur per domain: canonical, Open Graph, dan Twitter absolut untuk subhalaman.
import type { Metadata } from "next";
import { headers } from "next/headers";
import { BRANDS } from "./brands";
import { domainKanonik, PETA_LANDING } from "./landing-peta";

/** Domain kanonik permintaan ini; host di luar jaringan memakai domain brand bawaan. */
export async function domainSaatIni(): Promise<string> {
  const hdrs = await headers();
  const domain = domainKanonik(hdrs.get("host") ?? "");
  return Object.hasOwn(BRANDS, domain) ? domain : "cekhaki.com";
}

export async function metaHalaman(path: string, title: string, description: string): Promise<Metadata> {
  const domain = await domainSaatIni();
  const url = `https://${domain}${path}`;
  const gambar = `https://${domain}/lp-img/${PETA_LANDING[domain]}.jpg`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, type: "website", locale: "id_ID", siteName: "Hakio", images: [gambar] },
    twitter: { card: "summary_large_image", title, description, images: [gambar] },
    robots: { index: true, follow: true },
  };
}
