import React from "react";
import { prisma } from "@/lib/db";
import { LeadsManager } from "@/components/admin/leads-manager";

export default async function AdminLeadsPage() {
  const [leads, advisors] = await Promise.all([
    prisma.lead.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        assignedTo: { select: { id: true, name: true, email: true } },
        demoRequest: true,
        notes: { orderBy: { createdAt: "desc" } },
        activities: { orderBy: { createdAt: "desc" }, take: 25 },
      },
    }),
    prisma.adminUser.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
      select: { id: true, name: true, email: true },
    }),
  ]);

  const serialized = leads.map((l) => ({
    ...l,
    nextFollowUpAt: l.nextFollowUpAt ? l.nextFollowUpAt.toISOString() : null,
    createdAt: l.createdAt.toISOString(),
    demoRequest: l.demoRequest
      ? {
          id: l.demoRequest.id,
          arrangementStatus: l.demoRequest.arrangementStatus,
          preferredTimeframe: l.demoRequest.preferredTimeframe,
          arrangedForAt: l.demoRequest.arrangedForAt
            ? l.demoRequest.arrangedForAt.toISOString()
            : null,
          meetingDetails: l.demoRequest.meetingDetails,
        }
      : null,
    notes: l.notes.map((n) => ({
      id: n.id,
      authorName: n.authorName,
      body: n.body,
      createdAt: n.createdAt.toISOString(),
    })),
    activities: l.activities.map((a) => ({
      id: a.id,
      actorName: a.actorName,
      activityType: a.activityType,
      detail: a.detail,
      createdAt: a.createdAt.toISOString(),
    })),
  }));

  return <LeadsManager initialLeads={serialized} advisors={advisors} />;
}
