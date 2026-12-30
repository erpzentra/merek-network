// JSON-LD dari data yang memang tertulis di situs (footer, halaman Kontak, src/lib/paket.ts).
import { SET_PAKET } from "./paket";

export function skemaSitus(domain: string) {
  const asal = `https://${domain}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${asal}/#organization`,
        name: "Hakio",
        legalName: "PT Sellora Optima Teknologi",
        description: "Hakio adalah layanan merek dagang yang dikelola PT Sellora Optima Teknologi.",
        url: `${asal}/`,
        logo: `${asal}/hakio-icon-192.png`,
        email: "info@hakio.id",
        telephone: "+62-851-4841-6800",
        address: {
          "@type": "PostalAddress",
          streetAddress: "Gedung AD Premier Office Park Lt. 9, Jl. TB. Simatupang No. 5",
          addressLocality: "Jakarta Selatan",
          postalCode: "12430",
          addressCountry: "ID",
        },
      },
      {
        "@type": "WebSite",
        "@id": `${asal}/#website`,
        url: `${asal}/`,
        name: "Hakio",
        inLanguage: "id-ID",
        publisher: { "@id": `${asal}/#organization` },
      },
    ],
  };
}

export function skemaRemah(domain: string, nama: string, path: string) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Beranda", item: `https://${domain}/` },
      { "@type": "ListItem", position: 2, name: nama, item: `https://${domain}${path}` },
    ],
  };
}

export function skemaPaket(domain: string, path: string) {
  return {
    "@context": "https://schema.org",
    "@graph": Object.values(SET_PAKET)
      .flat()
      .map((p) => ({
        "@type": "Product",
        name: `${p.nama} ${p.audiens === "umk" ? "UMK" : "Perusahaan / Umum"} - Pendaftaran Merek`,
        description: p.deskripsi,
        brand: { "@type": "Brand", name: "Hakio" },
        offers: { "@type": "Offer", price: p.harga, priceCurrency: "IDR", url: `https://${domain}${path}` },
      })),
  };
}

export const teksSkema = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");
