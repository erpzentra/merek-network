// Menyusun landing page layanan Hakio dari HTML sumber menjadi modul TS (src/content/lp/<slug>.ts) dan menyiapkan gambarnya.
//
//   node scripts/susun-landing.mjs "<folder sumber>"
//
// Folder sumber berisi hakio-<slug>.html dan satu gambar per layanan (lihat GAMBAR). Yang diubah dari HTML sumber hanya:
//   1. tautan footer "Layanan": jalur relatif milik hakio.id diganti alamat domain yang memuat layanan itu (landing-peta.json);
//   2. satu <img> hero + sedikit CSS (HTML sumber tidak menyediakan tempat gambar);
// selebihnya persis. Domain, canonical, Open Graph, tag pelacakan, dan badge PSE footer (menggantikan <img class="pse">)
// disuntikkan saat permintaan (src/lib/landing.ts).
// Skrip ini alat sekali jalan (membutuhkan `sharp`, yang ikut terpasang bersama Next); hasilnya dicatat di repo.
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const sumber = process.argv[2];
if (!sumber || !existsSync(sumber)) {
  console.error('pemakaian: node scripts/susun-landing.mjs "<folder sumber>"');
  process.exit(1);
}
const { default: sharp } = await import("sharp").catch(() => {
  console.error("paket `sharp` tidak ada; jalankan `npm ci` dulu (ikut terpasang bersama next)");
  process.exit(1);
});

const PETA = JSON.parse(readFileSync(join(ROOT, "src/lib/landing-peta.json"), "utf8"));
const DOMAIN_UNTUK_SLUG = Object.fromEntries(Object.entries(PETA).map(([d, s]) => [s, d]));
const GAMBAR = {
  "analisa-potensi-lolos": "analisa potensi lolos.jpg",
  "monitoring-merek": "monitoring merek.jpg",
  "sanggahan-merek": "sanggahan.jpg",
  "pembuatan-nib": "pembuatan nib.jpg",
  "perpanjangan-merek": "perpanjangan merek.jpeg",
  "pengajuan-banding": "pengajuan banding.jpg",
};
const PENDAFTARAN = "https://hakio.id/daftar-merek";

const CSS_HERO =
  ".herocol{display:grid;gap:18px;align-content:start;min-width:0}" +
  ".heroimg{width:100%;height:auto;aspect-ratio:1/1;max-height:440px;object-fit:cover;object-position:center;border-radius:20px;border:1px solid rgba(255,255,255,.16);background:#0B2160}" +
  "@media(max-width:960px){.heroimg{max-height:340px}}";

mkdirSync(join(ROOT, "src/content/lp"), { recursive: true });
mkdirSync(join(ROOT, "public/lp-img"), { recursive: true });

const sekali = (html, re, ganti, apa) => {
  const n = (html.match(new RegExp(re.source, re.flags.includes("g") ? re.flags : re.flags + "g")) ?? []).length;
  if (n !== 1) throw new Error(`${apa}: diharapkan tepat 1 kecocokan, ditemukan ${n}`);
  return html.replace(re, ganti);
};

for (const [slug, namaGambar] of Object.entries(GAMBAR)) {
  const berkas = join(sumber, `hakio-${slug}.html`);
  const gambar = join(sumber, namaGambar);
  if (!existsSync(berkas)) throw new Error(`tidak ada: ${berkas}`);
  if (!existsSync(gambar)) throw new Error(`tidak ada: ${gambar}`);
  let html = readFileSync(berkas, "utf8");

  // 1. Tautan footer.
  for (const [s, domain] of Object.entries(DOMAIN_UNTUK_SLUG)) {
    html =
      s === slug
        ? sekali(html, new RegExp(`href="/${s}" class="cur"`), 'href="/" class="cur"', `footer ${slug}: tautan sendiri`)
        : sekali(html, new RegExp(`href="/${s}"`), `href="https://${domain}/"`, `footer ${slug}: ${s}`);
  }
  html = sekali(html, /href="\/daftar-merek"/, `href="${PENDAFTARAN}"`, `footer ${slug}: daftar-merek`);

  // 2. Gambar hero di atas kartu ringkasan (kolom kanan).
  const judul = (html.match(/<title>([^<]*?)\s*\|\s*Hakio<\/title>/)?.[1] ?? slug).trim();
  const img = `<img class="heroimg" src="/lp-img/${slug}.webp" width="900" height="900" alt="Ilustrasi layanan ${judul}" fetchpriority="high" decoding="async">`;
  html = sekali(html, /(<aside class="card"[^>]*>[\s\S]*?<\/aside>)/, `<div class="herocol">${img}$1</div>`, `hero ${slug}`);
  html = sekali(html, /<\/style>/, `${CSS_HERO}</style>`, `style ${slug}`);

  writeFileSync(
    join(ROOT, `src/content/lp/${slug}.ts`),
    `// DIBANGKITKAN oleh scripts/susun-landing.mjs dari hakio-${slug}.html. Jangan disunting; ubah sumbernya lalu jalankan ulang.\nexport default ${JSON.stringify(html)};\n`,
  );

  // 3. Gambar: webp 900 px untuk halaman, JPG asli untuk og:image (WhatsApp/Facebook tidak andal membaca webp).
  await sharp(gambar).resize({ width: 900 }).webp({ quality: 80 }).toFile(join(ROOT, `public/lp-img/${slug}.webp`));
  copyFileSync(gambar, join(ROOT, `public/lp-img/${slug}.jpg`));
  console.log(`${slug.padEnd(22)} ${(html.length / 1024).toFixed(0)} KB html, gambar ${namaGambar}`);
}
