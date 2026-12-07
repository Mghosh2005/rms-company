import React from "react";
import type { Metadata } from "next";
import { buildPageMetadata, getPublicFeaturesCatalog } from "@/lib/cms";
import { FeaturesClient } from "@/components/pages/features-client";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("features", "/features");
}

export default async function FeaturesPage() {
  const features = await getPublicFeaturesCatalog();
  return <FeaturesClient features={features} />;
}
