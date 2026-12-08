/**
 * Data pendaftaran PSE Lingkup Privat Komdigi milik PT Sellora Optima Teknologi (pengelola Hakio), disalin persis dari
 * registri pse.komdigi.go.id. Yang terdaftar adalah perusahaannya, bukan produk Hakio atau domain jaringan ini, jadi
 * kata kunci pencarian = nama perusahaan (mencari "hakio" di portal tidak menemukan apa pun). Portal juga tidak bisa
 * di-deep-link ke hasil pencarian, jadi badge membuka halaman pencarian sambil menyalin kata kunci ini.
 */
export const PSE_REGISTRATION = {
  company: "PT Sellora Optima Teknologi",
  entity: "SELLORA OPTIMA TEKNOLOGI",
  systemName: "SELLORA",
  domain: "sellora.id",
  number: "030100.01/DJAI.PSE/09/2026",
  type: "Domestik",
  registeredOn: "28 September 2026",
  searchUrl: "https://pse.komdigi.go.id/pse",
  searchKeyword: "sellora",
} as const;

export const PSE_ARIA_LABEL = `PSE Lingkup Privat Komdigi: cek pendaftaran ${PSE_REGISTRATION.company} di portal PSE dengan kata kunci "${PSE_REGISTRATION.searchKeyword}" (membuka tab baru)`;
export const PSE_TOAST_JUDUL = `Kata kunci "${PSE_REGISTRATION.searchKeyword}" disalin`;
export const PSE_TOAST_KETERANGAN = "Tempel di kolom pencarian PSE Komdigi, lalu tekan Enter.";

const attr = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
// Teks di dalam <script>: JSON valid sekaligus tidak bisa menutup tag skrip.
const js = (s: string) => JSON.stringify(s).replace(/</g, "\\u003c");

/**
 * CSS badge untuk landing page layanan (HTML statis di src/content/lp). Hanya memakai token halaman itu (--navy, --ink,
 * --muted, --line); kotak logo sengaja putih supaya logo resmi tetap terbaca. Selektor `.ftr .pse-…` mengalahkan aturan
 * `.ftr a{display:block;…}` milik halaman. Di layar ≤560px toast dinaikkan supaya tidak menutupi tombol WhatsApp melayang.
 */
export const PSE_CSS_LANDING =
  ".pse-baris{max-width:1160px;margin:32px auto 0;padding:0 24px}" +
  ".pse-badge{display:flex;flex-wrap:wrap;align-items:center;gap:12px 20px}" +
  ".pse-label{font-size:11px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:var(--navy)}" +
  ".pse-pt{margin-top:4px;font-size:13px;font-weight:700;letter-spacing:.03em;text-transform:uppercase;color:var(--ink)}" +
  ".ftr .pse-tautan{display:inline-flex;align-items:center;gap:10px;padding:8px 14px;border-radius:12px;background:#fff;border:1px solid var(--line);box-shadow:0 1px 2px rgba(8,24,74,.06);transition:box-shadow .15s,transform .15s}" +
  ".ftr .pse-tautan:hover{transform:translateY(-1px);box-shadow:0 6px 16px -8px rgba(8,24,74,.35)}" +
  ".ftr .pse-tautan:focus-visible{outline:2px solid var(--navy);outline-offset:2px}" +
  ".pse-tautan img{display:block;width:auto}" +
  ".pse-pemisah{width:1px;height:28px;background:rgba(0,0,0,.1)}" +
  ".pse-toast{position:fixed;left:16px;right:16px;bottom:24px;z-index:60;display:flex;justify-content:center;pointer-events:none}" +
  ".pse-toast-kartu{pointer-events:auto;width:100%;max-width:384px;padding:16px;border-radius:14px;background:#fff;border:1px solid var(--line);box-shadow:0 12px 32px -8px rgba(8,24,74,.3)}" +
  ".pse-toast-judul{font-size:14px;font-weight:700;color:var(--ink)}" +
  ".pse-toast-ket{margin-top:4px;font-size:13px;color:var(--muted)}" +
  "@media(max-width:560px){.pse-toast{bottom:88px}}";

/**
 * Tempat alt logo Komdigi di `PSE_BADGE_HTML_LANDING`. landing.ts menggantinya dengan alt gambar PSE lama di HTML sumber
 * (sudah ter-escape di sana), supaya teks alt yang sudah terindeks mesin pencari tidak berubah karena penggantian badge.
 */
export const PENANDA_ALT_KOMDIGI = "__ALT_PSE_LAMA__";

/**
 * Baris badge (label + nama PT di kiri, kotak logo di kanan; turun ke bawah bila tidak muat) yang disisipkan tepat di
 * atas baris copyright footer. Halaman itu tidak memakai React, jadi salin kata kunci + toast lewat skrip kecil; teks
 * toast diisi lewat textContent, bukan innerHTML. Klik tanpa preventDefault: tautan tetap terbuka walau clipboard ditolak,
 * dan toast hanya muncul bila salin berhasil.
 */
export const PSE_BADGE_HTML_LANDING = `<div class="pse-baris"><div class="pse-badge">
<div><div class="pse-label">Terdaftar PSE</div><div class="pse-pt">${attr(PSE_REGISTRATION.company)}</div></div>
<a class="pse-tautan" href="${attr(PSE_REGISTRATION.searchUrl)}" target="_blank" rel="noopener noreferrer" data-pse-kata-kunci="${attr(PSE_REGISTRATION.searchKeyword)}" aria-label="${attr(PSE_ARIA_LABEL)}"><img src="/logos/logo-komdigi.png" alt="${PENANDA_ALT_KOMDIGI}" width="52" height="36" loading="lazy" decoding="async" style="height:36px"><span class="pse-pemisah" aria-hidden="true"></span><img src="/logos/logo-pse-small.png" alt="" width="102" height="28" loading="lazy" decoding="async" style="height:28px"></a>
</div></div>
<div class="pse-toast" id="pse-toast" role="status" aria-live="polite"></div>
<script>(function(){var a=document.querySelector("a[data-pse-kata-kunci]"),t=document.getElementById("pse-toast"),h;if(!a||!t)return;a.addEventListener("click",function(){if(!navigator.clipboard)return;navigator.clipboard.writeText(a.getAttribute("data-pse-kata-kunci")).then(function(){var k=document.createElement("div"),j=document.createElement("div"),d=document.createElement("div");k.className="pse-toast-kartu";j.className="pse-toast-judul";d.className="pse-toast-ket";j.textContent=${js(PSE_TOAST_JUDUL)};d.textContent=${js(PSE_TOAST_KETERANGAN)};k.appendChild(j);k.appendChild(d);t.replaceChildren(k);clearTimeout(h);h=setTimeout(function(){t.replaceChildren()},5000)},function(){})})})();</script>
`;
