import type { MetadataRoute } from "next";
import { getPublicCompanySettings, resolvePublicSiteBaseUrl } from "@/lib/cms";

export const dynamic = "force-dynamic";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const company = await getPublicCompanySettings();
  const cleanBase = resolvePublicSiteBaseUrl(company.canonicalBaseUrl);

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/admin/*", "/api/admin/*"],
      },
    ],
    sitemap: cleanBase ? `${cleanBase}/sitemap.xml` : undefined,
  };
}
