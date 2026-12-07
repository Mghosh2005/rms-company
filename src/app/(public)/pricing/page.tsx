import React from "react";
import type { Metadata } from "next";
import { buildPageMetadata, getPublicPricingCatalog } from "@/lib/cms";
import { PricingClient } from "@/components/pages/pricing-client";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("pricing", "/pricing");
}

export default async function PricingPage() {
  const { plans, addOns } = await getPublicPricingCatalog();
  return <PricingClient plans={plans} addOns={addOns} />;
}
