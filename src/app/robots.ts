import type { MetadataRoute } from "next";
import { getPublicCompanySettings } from "@/lib/cms";

export const dynamic = "force-dynamic";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const company = await getPublicCompanySettings();
  const baseUrl =
    company.canonicalBaseUrl?.trim() ||
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    "";
  const cleanBase = baseUrl ? baseUrl.replace(/\/+$/, "") : "";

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
