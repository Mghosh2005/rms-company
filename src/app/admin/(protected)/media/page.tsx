import React from "react";
import { prisma } from "@/lib/db";
import { isCloudinaryConfigured } from "@/lib/cloudinary";
import { MediaManager } from "@/components/admin/media-manager";

export default async function AdminMediaPage() {
  const assets = await prisma.mediaAsset.findMany({
    orderBy: [{ isSystem: "desc" }, { createdAt: "desc" }],
  });
  return (
    <MediaManager
      initialAssets={assets}
      cloudinaryConfigured={isCloudinaryConfigured()}
    />
  );
}
