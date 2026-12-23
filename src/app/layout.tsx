import type { Metadata } from "next";
import { headers } from "next/headers";
import { getBrandById } from "@/lib/brands";
import { daftarGtm, skripGtm } from "@/lib/analitik";
import "./globals.css";

export const metadata: Metadata = {
  title: "Merek Network",
  description: "Layanan merek dagang Indonesia",
  icons: {
    // Logo Hakio yang sama dengan landing page (src/lib/landing.ts); dibangkitkan scripts/buat-favicon.mjs.
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/hakio-icon-48.png", type: "image/png", sizes: "48x48" },
      { url: "/hakio-icon-192.png", type: "image/png", sizes: "192x192" },
    ],
    apple: [{ url: "/hakio-apple-180.png", sizes: "180x180" }],
    shortcut: "/favicon.ico",
  },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const hdrs = await headers();
  const brandId = hdrs.get("x-brand-id") ?? "hakimerek";
  const brand = getBrandById(brandId);
  const gtagIds = [brand.gtagId, brand.ga4Id].filter(
    (id): id is string => Boolean(id),
  );
  const gtagConversionLabel = brand.gtagConversionLabel;
  const gtmIds = daftarGtm(brand);
  const metaPixelId = brand.metaPixelId;

  return (
    <html lang="id">
      <head>
        {/* Atribusi UTM: menambah "Ref: <kode>" ke pesan WhatsApp saat diklik (public/atribusi.js, best-effort). */}
        <script src="/atribusi.js" defer />
        {gtmIds.length > 0 && (
          <script
            dangerouslySetInnerHTML={{
              __html: skripGtm(gtmIds),
            }}
          />
        )}
        {gtagIds.length > 0 && (
          <>
            {gtagIds.map((id) => (
              <script
                key={id}
                async
                src={`https://www.googletagmanager.com/gtag/js?id=${id}`}
              />
            ))}
            <script
              dangerouslySetInnerHTML={{
                __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());${gtagIds.map((id) => `gtag('config','${id}');`).join("")}`,
              }}
            />
          </>
        )}
        {gtagConversionLabel && (
          <script
            dangerouslySetInnerHTML={{
              __html: `function gtag_report_conversion(url){var cb=function(){if(typeof url!='undefined'){window.location=url;}};gtag('event','conversion',{'send_to':'${gtagConversionLabel}','value':1.0,'currency':'IDR','event_callback':cb});return false;}`,
            }}
          />
        )}
        {metaPixelId && (
          <script
            dangerouslySetInnerHTML={{
              __html: `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${metaPixelId}');fbq('track','PageView');`,
            }}
          />
        )}
      </head>
      <body>
        {gtmIds.map((id) => (
          <noscript key={id}>
            <iframe
              src={`https://www.googletagmanager.com/ns.html?id=${id}`}
              height="0"
              width="0"
              style={{ display: "none", visibility: "hidden" }}
            />
          </noscript>
        ))}
        {metaPixelId && (
          <noscript>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              height="1"
              width="1"
              style={{ display: "none" }}
              alt=""
              src={`https://www.facebook.com/tr?id=${metaPixelId}&ev=PageView&noscript=1`}
            />
          </noscript>
        )}
        {children}
      </body>
    </html>
  );
}
