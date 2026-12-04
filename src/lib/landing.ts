// Landing page layanan Hakio yang disajikan di `/` tiap domain (lihat landing-peta.json dan src/middleware.ts).
// HTML-nya statis dan mandiri (src/content/lp/*.ts, dibangkitkan scripts/susun-landing.mjs); di sini hanya ditambahkan
// hal yang bergantung pada domain: canonical, Open Graph, dan tag pelacakan brand.
import { getBrandByHost, type Brand } from "./brands";
import { bodyAnalitik, headAnalitik } from "./analitik";
import { domainKanonik } from "./landing-peta";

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

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const ambil = (html: string, re: RegExp) => (html.match(re)?.[1] ?? "").trim();

export function suntikLanding(html: string, slug: string, host: string): string {
  const brand: Brand = getBrandByHost(host);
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
    headAnalitik(brand),
  ].join("");
  return html.replace("</head>", `${head}</head>`).replace("<body>", `<body>${bodyAnalitik(brand)}`);
}
