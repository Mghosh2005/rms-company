import React from "react";
import type { Metadata } from "next";
import { buildPageMetadata, getPageSections } from "@/lib/cms";
import { AboutClient } from "@/components/pages/about-client";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("about", "/about");
}

export default async function AboutPage({
  searchParams,
}: {
  searchParams: Promise<{ preview?: string }>;
}) {
  const sp = await searchParams;
  const sections = await getPageSections("about", sp.preview === "1");
  return <AboutClient section={sections["about-vision"]} />;
}
