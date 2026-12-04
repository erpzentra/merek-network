// Tag pelacakan per brand untuk halaman yang disajikan sebagai HTML mentah (landing.ts).
// Isinya SAMA dengan yang dipasang src/app/layout.tsx untuk halaman React; kalau salah satu berubah, ubah keduanya.
import type { Brand } from "./brands";

/** Potongan untuk disisipkan sebelum </head>. */
export function headAnalitik(brand: Brand): string {
  const gtagIds = [brand.gtagId, brand.ga4Id].filter((id): id is string => Boolean(id));
  const bagian: string[] = [];
  if (brand.gtmId) {
    bagian.push(
      `<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${brand.gtmId}');</script>`,
    );
  }
  if (gtagIds.length > 0) {
    for (const id of gtagIds) bagian.push(`<script async src="https://www.googletagmanager.com/gtag/js?id=${id}"></script>`);
    bagian.push(
      `<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());${gtagIds.map((id) => `gtag('config','${id}');`).join("")}</script>`,
    );
  }
  if (brand.metaPixelId) {
    bagian.push(
      `<script>!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${brand.metaPixelId}');fbq('track','PageView');</script>`,
    );
  }
  return bagian.join("");
}

/** Potongan <noscript> untuk disisipkan tepat setelah <body>. */
export function bodyAnalitik(brand: Brand): string {
  const bagian: string[] = [];
  if (brand.gtmId) {
    bagian.push(
      `<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=${brand.gtmId}" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>`,
    );
  }
  if (brand.metaPixelId) {
    bagian.push(
      `<noscript><img height="1" width="1" style="display:none" alt="" src="https://www.facebook.com/tr?id=${brand.metaPixelId}&ev=PageView&noscript=1"></noscript>`,
    );
  }
  return bagian.join("");
}
