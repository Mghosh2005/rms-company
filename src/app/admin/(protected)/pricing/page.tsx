import React from "react";
import { prisma } from "@/lib/db";
import { PricingManager } from "@/components/admin/pricing-manager";

export default async function AdminPricingPage() {
  const plans = await prisma.pricingPlan.findMany({
    orderBy: { sortOrder: "asc" },
    include: { features: { orderBy: { sortOrder: "asc" } } },
  });

  return <PricingManager initialPlans={plans} />;
}
