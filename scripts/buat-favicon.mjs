// Membangkitkan favicon dari logo Hakio yang tertanam di HTML landing (kotak biru tua dengan huruf H kuning).
//
//   node scripts/buat-favicon.mjs "<folder sumber>"
//
// Landing page disajikan sebagai HTML mentah (src/lib/landing.ts), jadi layout.tsx tidak berlaku; tag <link rel="icon"> disuntikkan
// di sana. Logo sumber hanya 96x94 px, jadi 192 px dan 180 px adalah hasil pembesaran (sedikit lembut, cukup untuk ikon). Keluaran:
// public/favicon.ico (16/32/48), hakio-icon-48.png, hakio-icon-192.png, hakio-apple-180.png (opak, iOS mengisi transparan dengan hitam).
// `hakio-mark.png` dan `favicon.png` lama (huruf H bergaya S) tidak diubah; dipakai halaman lama di luar landing.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const sumber = process.argv[2];
const berkas = sumber && join(sumber, "hakio-perpanjangan-merek.html");
if (!berkas || !existsSync(berkas)) {
  console.error('pemakaian: node scripts/buat-favicon.mjs "<folder sumber>"');
  process.exit(1);
}
const { default: sharp } = await import("sharp");

const m = readFileSync(berkas, "utf8").match(/<img[^>]*src="data:image\/png;base64,([A-Za-z0-9+/=]+)"/);
if (!m) throw new Error("logo tertanam tidak ditemukan di HTML sumber");
const logo = Buffer.from(m[1], "base64");
const meta = await sharp(logo).metadata();
if (!meta.width || !meta.height || Math.abs(meta.width - meta.height) > 6) throw new Error(`ukuran logo tak terduga: ${meta.width}x${meta.height}`);

// Jadikan persegi (96x94 -> 96x96) dengan pinggiran transparan.
const sisi = Math.max(meta.width, meta.height);
const persegi = await sharp(logo)
  .extend({ top: Math.floor((sisi - meta.height) / 2), bottom: Math.ceil((sisi - meta.height) / 2), left: 0, right: 0, background: { r: 0, g: 0, b: 0, alpha: 0 } })
  .png()
  .toBuffer();
const ubah = (n) => sharp(persegi).resize(n, n, { kernel: "lanczos3" }).png().toBuffer();

const p16 = await ubah(16), p32 = await ubah(32), p48 = await ubah(48), p192 = await ubah(192);
writeFileSync(join(ROOT, "public/hakio-icon-48.png"), p48);
writeFileSync(join(ROOT, "public/hakio-icon-192.png"), p192);

// Apple touch icon: opak dan tanpa sudut membulat (iOS membulatkannya sendiri). Tepi 6 px dipotong supaya hanya biru tua polos yang
// tersisa di pinggir (tepi kotak berantialias dan tampak sebagai garis bila hanya diperluas dengan warna latar).
const { data } = await sharp(persegi).raw().toBuffer({ resolveWithObject: true });
const px = (Math.floor(sisi / 2) * sisi + 8) * 4;
const latar = { r: data[px], g: data[px + 1], b: data[px + 2] };
const pangkas = 6;
const apel = await sharp(persegi)
  .extract({ left: pangkas, top: pangkas, width: sisi - 2 * pangkas, height: sisi - 2 * pangkas })
  .resize(180, 180, { kernel: "lanczos3" })
  .flatten({ background: latar })
  .png()
  .toBuffer();
writeFileSync(join(ROOT, "public/hakio-apple-180.png"), apel);

// favicon.ico berisi PNG (didukung semua peramban modern); entri 16/32/48.
const gambar = [[16, p16], [32, p32], [48, p48]];
const kepala = Buffer.alloc(6); kepala.writeUInt16LE(1, 2); kepala.writeUInt16LE(gambar.length, 4);
let offset = 6 + 16 * gambar.length;
const entri = gambar.map(([n, buf]) => {
  const e = Buffer.alloc(16);
  e.writeUInt8(n, 0); e.writeUInt8(n, 1); e.writeUInt16LE(1, 4); e.writeUInt16LE(32, 6); e.writeUInt32LE(buf.length, 8); e.writeUInt32LE(offset, 12);
  offset += buf.length;
  return e;
});
writeFileSync(join(ROOT, "public/favicon.ico"), Buffer.concat([kepala, ...entri, ...gambar.map(([, b]) => b)]));
console.log(`logo ${meta.width}x${meta.height}, latar apple rgb(${latar.r},${latar.g},${latar.b}); ditulis favicon.ico, hakio-icon-48/192.png, hakio-apple-180.png`);
