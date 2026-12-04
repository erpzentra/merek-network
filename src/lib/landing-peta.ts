// Peta domain -> landing page layanan (`/` tiap domain). Ringan dan tanpa dependensi berat karena dipakai middleware;
// isi halaman sendiri ada di landing.ts. Sumber tunggal: landing-peta.json (dibaca juga oleh scripts/susun-landing.mjs).
import peta from "./landing-peta.json";
import { DOMAIN_ALIASES } from "./brands";

export type DomainLanding = keyof typeof peta;
export type SlugLanding = (typeof peta)[DomainLanding];

export const PETA_LANDING: Record<string, string> = peta;
export const SLUG_LANDING: readonly string[] = Object.values(peta);

/** Domain kanonik untuk host (tanpa port, huruf kecil, alias .id dipetakan). */
export function domainKanonik(host: string): string {
  const bersih = host.split(":")[0].toLowerCase();
  return DOMAIN_ALIASES[bersih] ?? bersih;
}

/**
 * Slug landing page untuk host, atau null. Sengaja PERSIS: host asing (hostname uji, localhost, www.*) bukan milik peta,
 * jadi tetap melihat halaman lama dan tidak ikut menyajikan isi yang sama di alamat lain.
 */
export function slugUntukHost(host: string): string | null {
  return PETA_LANDING[domainKanonik(host)] ?? null;
}
