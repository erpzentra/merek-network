import { domainSaatIni } from "@/lib/seo";

// llms.txt per host; hanya menunjuk halaman yang memang ada di domain itu.
const HALAMAN = [
  ["/", "Beranda"],
  ["/daftar-merek", "Pendaftaran merek dagang"],
  ["/cek-merek", "Cek nama merek"],
  ["/kelas-produk-jasa", "Kelas produk/jasa"],
  ["/biaya", "Biaya pendaftaran"],
  ["/harga", "Paket harga"],
  ["/perpanjang", "Perpanjangan merek"],
  ["/tentang", "Tentang Hakio"],
  ["/kontak", "Kontak"],
];

export async function GET() {
  const domain = await domainSaatIni();
  const teks = [
    "# Hakio",
    "",
    "> Layanan merek dagang di Indonesia, dikelola PT Sellora Optima Teknologi.",
    "",
    "## Halaman",
    ...HALAMAN.map(([path, nama]) => `- [${nama}](https://${domain}${path})`),
    "",
  ].join("\n");
  return new Response(teks, { headers: { "Content-Type": "text/plain; charset=utf-8", Vary: "Host" } });
}
