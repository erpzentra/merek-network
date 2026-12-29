import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import { BRANDS } from "@/lib/brands";
import { domainKanonik } from "@/lib/landing-peta";

// robots.txt per host; baris Sitemap menunjuk ke sitemap domain yang sama.
export default async function robots(): Promise<MetadataRoute.Robots> {
  const hdrs = await headers();
  const domain = domainKanonik(hdrs.get("host") ?? "");
  const rules = { userAgent: "*", allow: "/" };
  if (!Object.hasOwn(BRANDS, domain)) return { rules };
  return { rules, sitemap: `https://${domain}/sitemap.xml` };
}
