import { headers } from "next/headers";
import { Metadata } from "next";
import { getBrandById } from "@/lib/brands";
import SubPageLayout from "@/components/SubPageLayout";
import { metaHalaman } from "@/lib/seo";
import { PSE_REGISTRATION } from "@/lib/pse";

export async function generateMetadata(): Promise<Metadata> {
  return metaHalaman(
    "/tentang",
    "Tentang Hakio — PT Sellora Optima Teknologi",
    "Hakio adalah layanan merek dagang yang dikelola PT Sellora Optima Teknologi di Jakarta Selatan. Kenali layanan, alamat kantor, dan kontak kami.",
  );
}

export default async function Page() {
  const hdrs = await headers();
  const brand = getBrandById(hdrs.get("x-brand-id") ?? "cekhaki");
  return (
    <SubPageLayout
      brand={brand}
      activeNav="/tentang"
      eyebrow="Tentang Kami"
      title="Tentang Hakio"
      intro="Hakio adalah layanan merek dagang yang dikelola PT Sellora Optima Teknologi, membantu UMKM, perorangan, dan perusahaan mengurus merek di DJKI."
    >
      <h2>Layanan</h2>
      <ul>
        <li><a href="/daftar-merek">Pendaftaran merek dagang</a></li>
        <li><a href="/cek-merek">Cek nama merek</a></li>
        <li><a href="https://cekhaki.com/">Analisa potensi lolos</a></li>
        <li><a href="https://hkimerek.com/">Monitoring merek</a></li>
        <li><a href="https://daftarmerekmu.com/">Sanggahan merek</a></li>
        <li><a href="https://hakioai.com/">Pengajuan banding</a></li>
        <li><a href="https://hakimerek.com/">Perpanjangan merek</a></li>
        <li><a href="https://merekin.com/">Pembuatan NIB</a></li>
      </ul>

      <h2>Perusahaan pengelola</h2>
      <p><strong>PT Sellora Optima Teknologi</strong>, Gedung AD Premier Office Park Lt. 9, Jl. TB. Simatupang No. 5, Jakarta Selatan 12430. Perusahaan terdaftar sebagai Penyelenggara Sistem Elektronik (PSE) Lingkup Privat di Komdigi dengan nomor {PSE_REGISTRATION.number} untuk sistem {PSE_REGISTRATION.systemName} ({PSE_REGISTRATION.domain}).</p>

      <h2>Kontak</h2>
      <p>WhatsApp 0851-4841-6800 atau email <a href="mailto:info@hakio.id">info@hakio.id</a>. Jam operasional Senin–Jumat, 09.00–17.00 WIB. Selengkapnya di <a href="/kontak">halaman kontak</a>.</p>
    </SubPageLayout>
  );
}
