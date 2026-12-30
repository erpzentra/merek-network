// Landing page layanan Hakio yang disajikan di `/` tiap domain (lihat landing-peta.json dan src/middleware.ts).
// HTML-nya statis dan mandiri (src/content/lp/*.ts, dibangkitkan scripts/susun-landing.mjs); di sini hanya ditambahkan
// hal yang bergantung pada domain: canonical, Open Graph, dan tag pelacakan brand, plus badge PSE di footer (src/lib/pse.ts).
import { getBrandByHost, type Brand } from "./brands";
import { bodyAnalitik, headAnalitik } from "./analitik";
import { domainKanonik } from "./landing-peta";
import { skemaSitus, teksSkema } from "./skema";
import { PENANDA_ALT_KOMDIGI, PSE_BADGE_HTML_LANDING, PSE_CSS_LANDING } from "./pse";

const MUAT: Record<string, () => Promise<{ default: string }>> = {
  "analisa-potensi-lolos": () => import("@/content/lp/analisa-potensi-lolos"),
  "monitoring-merek": () => import("@/content/lp/monitoring-merek"),
  "sanggahan-merek": () => import("@/content/lp/sanggahan-merek"),
  "pembuatan-nib": () => import("@/content/lp/pembuatan-nib"),
  "perpanjangan-merek": () => import("@/content/lp/perpanjangan-merek"),
  "pengajuan-banding": () => import("@/content/lp/pengajuan-banding"),
};

export async function ambilHtmlLanding(slug: string): Promise<string | null> {
  const muat = Object.hasOwn(MUAT, slug) ? MUAT[slug] : undefined;
  return muat ? (await muat()).default : null;
}

// Gambar PSE statis (tak bisa diklik) di kolom merek footer HTML sumber diganti badge PSE yang bisa diklik di baris sendiri,
// tepat di atas baris copyright. Hanya bila bentuk footer persis seperti yang dikenal (tepat satu gambar lama dan satu baris
// copyright); bila sumbernya berubah, halaman disajikan apa adanya daripada badge ganda atau salah tempat.
const RE_PSE_LAMA = /<img class="pse"[^>]*>/g;
const PENANDA_COPY = '<div class="copy">';

function pasangBadgePse(html: string, slug: string): { html: string; terpasang: boolean } {
  if ((html.match(RE_PSE_LAMA) ?? []).length !== 1 || html.split(PENANDA_COPY).length !== 2) {
    console.warn(`[landing] badge PSE tidak dipasang di ${slug}: bentuk footer HTML sumber berubah`);
    return { html, terpasang: false };
  }
  // Alt gambar lama dipindah apa adanya ke logo Komdigi badge baru (teks alt yang terindeks tidak boleh berubah).
  const altLama = /\salt="([^"]*)"/.exec(html.match(RE_PSE_LAMA)?.[0] ?? "")?.[1] ?? "";
  const badge = PSE_BADGE_HTML_LANDING.replace(PENANDA_ALT_KOMDIGI, () => altLama);
  return {
    html: html.replace(RE_PSE_LAMA, "").replace(PENANDA_COPY, () => badge + PENANDA_COPY),
    terpasang: true,
  };
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const ambil = (html: string, re: RegExp) => (html.match(re)?.[1] ?? "").trim();

// Tautan ke subhalaman di footer: tanpa ini tidak ada jalur klik dari beranda ke halaman lain di domain yang sama.
const TAUTAN_SITUS = [
  ["Cek Merek", "/cek-merek"],
  ["Daftar Merek", "/daftar-merek"],
  ["Kelas Produk/Jasa", "/kelas-produk-jasa"],
  ["Biaya", "/biaya"],
  ["Paket Harga", "/harga"],
  ["Perpanjang", "/perpanjang"],
  ["Blog", "/blog"],
  ["Tentang", "/tentang"],
  ["Kontak", "/kontak"],
];
const NAV_SITUS =
  '<nav class="situs" aria-label="Halaman situs" style="max-width:1160px;margin:28px auto 0;padding:0 24px;display:flex;flex-wrap:wrap;gap:0 18px">' +
  TAUTAN_SITUS.map(([label, href]) => `<a href="${href}">${label}</a>`).join("") +
  "</nav>";

// Judul kolom footer HTML sumber memakai h4 tepat setelah h2; dinaikkan ke h3 dengan tampilan yang sama.
function rapikanFooter(html: string): string {
  const awal = html.indexOf('<footer class="ftr">');
  if (awal < 0) return html;
  const footer = html
    .slice(awal)
    .replace(/<h4>([^<]*)<\/h4>/g, "<h3>$1</h3>")
    .replace(PENANDA_COPY, () => NAV_SITUS + PENANDA_COPY);
  return html.slice(0, awal).replace(".ftr h4{", ".ftr h3{font-family:inherit;") + footer;
}

export function suntikLanding(html: string, slug: string, host: string): string {
  const brand: Brand = getBrandByHost(host);
  const badge = pasangBadgePse(html, slug);
  const domain = domainKanonik(host);
  const asal = `https://${domain}`;
  // Teks <title>/<meta description> sudah ada di HTML sumber (tanpa entitas ganda), jadi dipakai ulang untuk og:*.
  const judul = ambil(html, /<title>([^<]*)<\/title>/i);
  const deskripsi = ambil(html, /<meta name="description" content="([^"]*)"/i);
  // HTML sumber tidak punya <link rel="icon"> dan layout.tsx tidak berlaku di sini, jadi tanpa ini tab peramban kosong.
  // Berkas dibangkitkan scripts/buat-favicon.mjs dari logo di halaman; /favicon.ico juga dipakai peramban/Google tanpa diminta.
  const ikon = [
    `<link rel="icon" href="/favicon.ico" sizes="any">`,
    `<link rel="icon" type="image/png" sizes="48x48" href="/hakio-icon-48.png">`,
    `<link rel="icon" type="image/png" sizes="192x192" href="/hakio-icon-192.png">`,
    `<link rel="apple-touch-icon" sizes="180x180" href="/hakio-apple-180.png">`,
  ].join("");
  const head = [
    ikon,
    `<link rel="canonical" href="${asal}/">`,
    `<meta name="theme-color" content="#08184A">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:locale" content="id_ID">`,
    `<meta property="og:site_name" content="Hakio">`,
    `<meta property="og:title" content="${judul}">`,
    `<meta property="og:description" content="${deskripsi}">`,
    `<meta property="og:url" content="${esc(asal)}/">`,
    `<meta property="og:image" content="${esc(asal)}/lp-img/${slug}.jpg">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    badge.terpasang ? `<style>${PSE_CSS_LANDING}</style>` : "",
    `<script type="application/ld+json">${teksSkema(skemaSitus(domain))}</script>`,
    headAnalitik(brand),
    // Atribusi UTM: menambah "Ref: <kode>" ke pesan WhatsApp saat diklik (public/atribusi.js, best-effort).
    `<script src="/atribusi.js" defer></script>`,
  ].join("");
  return rapikanFooter(badge.html)
    .replace("</head>", `${head}</head>`)
    .replace("<body>", `<body>${bodyAnalitik(brand)}`);
}
