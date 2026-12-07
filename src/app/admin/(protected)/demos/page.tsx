import React from "react";
import { prisma } from "@/lib/db";
import { DemosManager } from "@/components/admin/demos-manager";

export default async function AdminDemosPage() {
  const demos = await prisma.demoBooking.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      arrangedBy: { select: { name: true, email: true } },
      lead: {
        select: {
          referenceCode: true,
          contactPerson: true,
          businessName: true,
          email: true,
          phone: true,
          businessType: true,
          outletsCount: true,
          status: true,
        },
      },
    },
  });

  const serialized = demos.map((d) => ({
    ...d,
    arrangedForAt: d.arrangedForAt ? d.arrangedForAt.toISOString() : null,
    createdAt: d.createdAt.toISOString(),
  }));

  return <DemosManager initialDemos={serialized} />;
}
