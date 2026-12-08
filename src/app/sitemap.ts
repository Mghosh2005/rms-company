import type { MetadataRoute } from "next";
import { getPublicCompanySettings } from "@/lib/cms";

export const dynamic = "force-dynamic";

const PUBLIC_PATHS = [
  "/",
  "/features",
  "/solutions",
  "/pricing",
  "/demo",
  "/about",
  "/contact",
  "/privacy",
  "/terms",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const company = await getPublicCompanySettings();
  const baseUrl =
    company.canonicalBaseUrl?.trim() ||
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    "http://localhost:3000";

  const cleanBase = baseUrl.replace(/\/+$/, "");

  return PUBLIC_PATHS.map((routePath) => ({
    url: `${cleanBase}${routePath}`,
    lastModified: new Date(),
    changeFrequency: routePath === "/" ? "weekly" : "monthly",
    priority: routePath === "/" ? 1 : 0.8,
  }));
}
