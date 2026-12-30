import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import { BRANDS } from "@/lib/brands";
import { domainKanonik } from "@/lib/landing-peta";

// Halaman terindeks (200, tanpa noindex, canonical ke diri sendiri). /preview/hakioai sengaja noindex, jadi tidak dimuat.
const HALAMAN = [
  "/",
  "/daftar-merek",
  "/cek-merek",
  "/perpanjang",
  "/kelas-produk-jasa",
  "/harga",
  "/biaya",
  "/blog",
  "/kontak",
  "/tentang",
];

// Sitemap per host: situs ini melayani beberapa domain, tiap domain memuat URL-nya sendiri.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const hdrs = await headers();
  const domain = domainKanonik(hdrs.get("host") ?? "");
  if (!Object.hasOwn(BRANDS, domain)) return [];
  return HALAMAN.map((path) => ({
    url: path === "/" ? `https://${domain}/` : `https://${domain}${path}`,
  }));
}
