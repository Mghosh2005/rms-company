import React from "react";
import type { Metadata } from "next";
import { buildPageMetadata, getPageSections } from "@/lib/cms";
import { DemoClient } from "@/components/pages/demo-client";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("demo", "/demo");
}

export default async function DemoPage({
  searchParams,
}: {
  searchParams: Promise<{ preview?: string }>;
}) {
  const sp = await searchParams;
  const sections = await getPageSections("demo", sp.preview === "1");
  return <DemoClient section={sections["demo-hero"]} />;
}
