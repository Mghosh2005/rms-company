import React from "react";
import { prisma } from "@/lib/db";
import { SeoManager } from "@/components/admin/seo-manager";

export default async function AdminSeoPage() {
  const rows = await prisma.sEOSettings.findMany({ orderBy: { pageSlug: "asc" } });
  return <SeoManager initialRows={rows} />;
}
