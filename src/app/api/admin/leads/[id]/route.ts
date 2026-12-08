import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdminApiAuth } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";
import { extractClientIp } from "@/lib/rate-limit";
import { cleanOptionalText, leadUpdateSchema, parseJsonBody } from "@/lib/validation";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdminApiAuth(req);
  if (!auth.ok) return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });

  const { id } = await context.params;
  const existing = await prisma.lead.findUnique({
    where: { id },
    include: { demoRequest: true },
  });
  if (!existing) {
    return NextResponse.json({ ok: false, error: "Lead not found." }, { status: 404 });
  }

  const bodyResult = await parseJsonBody(req);
  if (!bodyResult.ok) {
    return NextResponse.json({ ok: false, error: bodyResult.error }, { status: 400 });
  }
  const parsed = leadUpdateSchema.safeParse(bodyResult.data);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message || "Invalid update payload." },
      { status: 400 },
    );
  }

  const input = parsed.data;
  if (input.assignedToId) {
    const advisor = await prisma.adminUser.findFirst({
      where: { id: input.assignedToId, isActive: true },
      select: { id: true },
    });
    if (!advisor) {
      return NextResponse.json(
        { ok: false, error: "Selected advisor does not exist or is inactive." },
        { status: 400 },
      );
    }
  }
  const activityLogs: Array<{ activityType: string; detail: string }> = [];

  if (input.status && input.status !== existing.status) {
    activityLogs.push({
      activityType: "STATUS_CHANGED",
      detail: `Changed status from ${existing.status} to ${input.status}`,
    });
  }
  if (input.assignedToId !== undefined && input.assignedToId !== existing.assignedToId) {
    activityLogs.push({
      activityType: "ASSIGNMENT_UPDATED",
      detail: input.assignedToId ? "Assigned lead to RMS advisor" : "Cleared lead assignment",
    });
  }
  if (input.note) {
    activityLogs.push({
      activityType: "NOTE_ADDED",
      detail: input.note.slice(0, 140),
    });
  }
  if (input.demoArrangementStatus) {
    activityLogs.push({
      activityType: "DEMO_UPDATED",
      detail: `Manual demo status updated to ${input.demoArrangementStatus}`,
    });
  }

  const updated = await prisma.$transaction(async (tx) => {
    await tx.lead.update({
      where: { id },
      data: {
        ...(input.status ? { status: input.status } : {}),
        ...(input.assignedToId !== undefined ? { assignedToId: input.assignedToId || null } : {}),
        ...(input.nextFollowUpAt !== undefined
          ? { nextFollowUpAt: input.nextFollowUpAt ? new Date(input.nextFollowUpAt) : null }
          : {}),
      },
      include: {
        assignedTo: { select: { id: true, name: true, email: true } },
        demoRequest: true,
        notes: { orderBy: { createdAt: "desc" } },
        activities: { orderBy: { createdAt: "desc" }, take: 25 },
      },
    });

    if (input.note) {
      await tx.leadNote.create({
        data: {
          leadId: id,
          authorId: auth.ctx.userId,
          authorName: auth.ctx.name,
          body: input.note,
        },
      });
    }

    if (
      input.demoArrangementStatus !== undefined ||
      input.demoArrangedForAt !== undefined ||
      input.demoMeetingDetails !== undefined
    ) {
      await tx.demoBooking.upsert({
        where: { leadId: id },
        update: {
          ...(input.demoArrangementStatus ? { arrangementStatus: input.demoArrangementStatus } : {}),
          ...(input.demoArrangedForAt !== undefined
            ? { arrangedForAt: input.demoArrangedForAt ? new Date(input.demoArrangedForAt) : null }
            : {}),
          ...(input.demoMeetingDetails !== undefined
            ? { meetingDetails: cleanOptionalText(input.demoMeetingDetails) }
            : {}),
          arrangedById: auth.ctx.userId,
        },
        create: {
          leadId: id,
          requestedChannel: existing.preferredContactMethod,
          arrangementStatus: input.demoArrangementStatus ?? "REQUESTED",
          arrangedForAt: input.demoArrangedForAt ? new Date(input.demoArrangedForAt) : null,
          meetingDetails: cleanOptionalText(input.demoMeetingDetails),
          arrangedById: auth.ctx.userId,
        },
      });
    }

    for (const act of activityLogs) {
      await tx.leadActivity.create({
        data: {
          leadId: id,
          actorId: auth.ctx.userId,
          actorName: auth.ctx.name,
          activityType: act.activityType,
          detail: act.detail,
        },
      });
    }

    return tx.lead.findUnique({
      where: { id },
      include: {
        assignedTo: { select: { id: true, name: true, email: true } },
        demoRequest: true,
        notes: { orderBy: { createdAt: "desc" } },
        activities: { orderBy: { createdAt: "desc" }, take: 25 },
      },
    });
  });

  await writeAuditLog({
    adminUserId: auth.ctx.userId,
    actorEmail: auth.ctx.email,
    action: "LEAD_UPDATED",
    entityType: "Lead",
    entityId: id,
    summary: `Updated lead ${existing.referenceCode} (${existing.businessName})`,
    metadata: activityLogs.length ? { changes: activityLogs } : undefined,
    ipAddress: extractClientIp(req),
  });

  return NextResponse.json({ ok: true, data: updated });
}
