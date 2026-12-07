import React from "react";
import { prisma } from "@/lib/db";
import { FeaturesManager } from "@/components/admin/features-manager";

export default async function AdminFeaturesPage() {
  const [features, media] = await Promise.all([
    prisma.feature.findMany({
      orderBy: [{ category: "asc" }, { sortOrder: "asc" }],
    }),
    prisma.mediaAsset.findMany({
      orderBy: { title: "asc" },
      select: { url: true, title: true },
    }),
  ]);

  return <FeaturesManager initialFeatures={features} mediaUrls={media} />;
}
