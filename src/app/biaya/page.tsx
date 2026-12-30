import { headers } from "next/headers";
import { Metadata } from "next";
import { getBrandById } from "@/lib/brands";
import { skemaPaket } from "@/lib/skema";
import Skema from "@/components/Skema";
import { metaHalaman, domainSaatIni } from "@/lib/seo";
import SubPageLayout from "@/components/SubPageLayout";
import PaketHarga from "@/components/PaketHarga";
import { VARIANT_BY_BRAND } from "@/lib/variants";
import { HARGA_MULAI_UMK, HARGA_MULAI_UMUM, rp } from "@/lib/paket";

export async function generateMetadata(): Promise<Metadata> {
  return metaHalaman(
    "/biaya",
    "Biaya Pendaftaran Merek Dagang 2026 — Transparan",
    `Rincian biaya daftar merek dagang: mulai ${rp(HARGA_MULAI_UMK)}/kelas (UMK) dan ${rp(HARGA_MULAI_UMUM)}/kelas (Perusahaan / Umum). Paket Basic, Pro, atau Business.`,
  );
}

export default async function Page() {
  const hdrs = await headers();
  const brand = getBrandById(hdrs.get("x-brand-id") ?? "cekhaki");
  // Warna yang sama dengan yang dipakai SubPageLayout, supaya toggle dan kartu menyatu dengan halaman.
  const varian = VARIANT_BY_BRAND[brand.id];
  const domain = await domainSaatIni();
  return (
    <SubPageLayout
      brand={brand}
      activeNav="/biaya"
      eyebrow="Harga Transparan"
      title="Biaya Pendaftaran Merek Dagang Tanpa Biaya Tersembunyi"
      intro="Harga di bawah adalah harga paket per kelas. Paket Basic Perusahaan / Umum sudah mencakup Penerimaan Negara Bukan Pajak (PNBP) resmi ke DJKI; isi tiap paket tertulis lengkap di kartunya."
    >
      <Skema data={skemaPaket(domain, "/biaya")} />
      <h2>Paket per kelas</h2>
      <PaketHarga
        whatsapp={brand.whatsapp}
        namaBrand={brand.name}
        aksen={varian?.accent ?? brand.accent}
        aksenTerang={varian?.accentDeep ?? brand.accentLight}
        tema="terang"
      />

      <h2>Yang termasuk dalam harga</h2>
      <ul>
        <li>Analisa awal nama merek + rekomendasi kelas produk/jasa</li>
        <li>Biaya resmi PNBP DJKI pada Paket Basic Perusahaan / Umum (tarif resmi: UMK Rp 500.000, umum Rp 2.800.000 per kelas)</li>
        <li>Pengisian formulir permohonan + upload dokumen ke DJKI Online</li>
        <li>Monitoring status permohonan sampai sertifikat terbit</li>
        <li>Konsultasi WhatsApp selama proses berlangsung</li>
      </ul>

      <h2>Kapan ada biaya tambahan?</h2>
      <p>Kalau merek Anda mencakup lebih dari 10 jenis barang/jasa dalam satu kelas, DJKI mengenakan biaya tambahan Rp 10.000 per jenis ekstra. Tim kami akan menginformasikan sebelum diproses, tidak ada kejutan di tengah jalan.</p>

      <h2>🏆 Garansi Termurah se-Indonesia</h2>
      <p>Kalau Anda menemukan jasa pendaftaran merek dagang yang lebih murah dari harga kami dengan <strong>cakupan layanan setara</strong> (biaya DJKI sudah masuk, pendampingan sampai sertifikat), <strong>selisih harganya kami ganti</strong>. Kirim bukti penawaran lawan via WhatsApp untuk klaim.</p>

      <h2>Perbandingan cepat</h2>
      <div className="sp-card-grid">
        <div className="sp-card">
          <div className="sp-card-title">Daftar sendiri di DJKI</div>
          <div className="sp-card-desc">Bayar PNBP saja, tapi harus paham istilah hukum, isi form, urus dokumen, dan monitor sendiri. Risiko salah kelas atau salah dokumen tinggi.</div>
        </div>
        <div className="sp-card">
          <div className="sp-card-title">Via kami</div>
          <div className="sp-card-desc">Selisih ~Rp 1 jt (UMK) atau ~Rp 700rb (Perusahaan / Umum) dari tarif resmi DJKI untuk jasa pendampingan penuh + garansi termurah. Cocok untuk pemilik bisnis yang mau fokus jualan.</div>
        </div>
      </div>
    </SubPageLayout>
  );
}
