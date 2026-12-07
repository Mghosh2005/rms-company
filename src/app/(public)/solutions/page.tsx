import React from "react";
import type { Metadata } from "next";
import { buildPageMetadata, getPageSections } from "@/lib/cms";
import { SolutionsClient } from "@/components/pages/solutions-client";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("solutions", "/solutions");
}

export default async function SolutionsPage({
  searchParams,
}: {
  searchParams: Promise<{ preview?: string }>;
}) {
  const sp = await searchParams;
  const sections = await getPageSections("solutions", sp.preview === "1");
  return <SolutionsClient header={sections["solutions-header"]} />;
}
