import React from "react";
import { prisma } from "@/lib/db";
import { AddOnsManager } from "@/components/admin/addons-manager";

export default async function AdminAddOnsPage() {
  const [addons, plans] = await Promise.all([
    prisma.addOn.findMany({
      orderBy: { sortOrder: "asc" },
      include: {
        planLinks: {
          include: { plan: { select: { id: true, name: true, slug: true } } },
        },
      },
    }),
    prisma.pricingPlan.findMany({
      orderBy: { sortOrder: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  return <AddOnsManager initialAddOns={addons} plans={plans} />;
}
