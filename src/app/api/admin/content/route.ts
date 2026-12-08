import { NextResponse, type NextRequest } from "next/server";
import { PublishStatus, type Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requireAdminApiAuth } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";
import { extractClientIp } from "@/lib/rate-limit";
import { cleanOptionalText, cmsSectionUpdateSchema, parseJsonBody } from "@/lib/validation";

export async function GET(req: NextRequest) {
  const auth = await requireAdminApiAuth(req);
  if (!auth.ok) return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });

  const pages = await prisma.websitePage.findMany({
    orderBy: { slug: "asc" },
    include: {
      sections: { orderBy: { sortOrder: "asc" } },
    },
  });
  return NextResponse.json({ ok: true, data: pages });
}

export async function PATCH(req: NextRequest) {
  const auth = await requireAdminApiAuth(req);
  if (!auth.ok) return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });

  const bodyResult = await parseJsonBody(req);
  if (!bodyResult.ok) {
    return NextResponse.json({ ok: false, error: bodyResult.error }, { status: 400 });
  }
  const parsed = cmsSectionUpdateSchema.safeParse(bodyResult.data);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message || "Invalid CMS update payload." },
      { status: 400 },
    );
  }

  const d = parsed.data;
  const existing = await prisma.websiteSection.findUnique({ where: { id: d.id } });
  if (!existing) {
    return NextResponse.json({ ok: false, error: "CMS section not found." }, { status: 404 });
  }

  const currentDraft =
    (existing.draftJson as Record<string, unknown> | null) ??
    (existing.publishedJson as Record<string, unknown> | null) ??
    {};

  const nextDraft = {
    eyebrow: d.eyebrow !== undefined ? cleanOptionalText(d.eyebrow) : (currentDraft.eyebrow ?? existing.eyebrow),
    headline: d.headline !== undefined ? d.headline : (currentDraft.headline ?? existing.headline),
    subheadline:
      d.subheadline !== undefined
        ? cleanOptionalText(d.subheadline)
        : (currentDraft.subheadline ?? existing.subheadline),
    body: d.body !== undefined ? cleanOptionalText(d.body) : (currentDraft.body ?? existing.body),
    ctaPrimaryLabel:
      d.ctaPrimaryLabel !== undefined
        ? cleanOptionalText(d.ctaPrimaryLabel)
        : (currentDraft.ctaPrimaryLabel ?? existing.ctaPrimaryLabel),
    ctaSecondaryLabel:
      d.ctaSecondaryLabel !== undefined
        ? cleanOptionalText(d.ctaSecondaryLabel)
        : (currentDraft.ctaSecondaryLabel ?? existing.ctaSecondaryLabel),
    mediaUrl:
      d.mediaUrl !== undefined ? cleanOptionalText(d.mediaUrl) : (currentDraft.mediaUrl ?? existing.mediaUrl),
    mediaAlt:
      d.mediaAlt !== undefined ? cleanOptionalText(d.mediaAlt) : (currentDraft.mediaAlt ?? existing.mediaAlt),
    isVisible: d.isVisible !== undefined ? d.isVisible : (currentDraft.isVisible ?? existing.isVisible),
  };

  if (d.action === "SAVE_DRAFT") {
    const updated = await prisma.websiteSection.update({
      where: { id: existing.id },
      data: {
        draftJson: nextDraft as Prisma.InputJsonValue,
        status: PublishStatus.DRAFT,
      },
    });
    await writeAuditLog({
      adminUserId: auth.ctx.userId,
      actorEmail: auth.ctx.email,
      action: "CMS_DRAFT_SAVED",
      entityType: "WebsiteSection",
      entityId: updated.id,
      summary: `Saved CMS draft for section "${existing.title}"`,
      ipAddress: extractClientIp(req),
    });
    return NextResponse.json({ ok: true, data: updated });
  }

  if (d.action === "TOGGLE_VISIBILITY") {
    const nextVis = d.isVisible ?? !existing.isVisible;
    const syncedDraft = { ...nextDraft, isVisible: nextVis };
    const updated = await prisma.websiteSection.update({
      where: { id: existing.id },
      data: {
        isVisible: nextVis,
        draftJson: syncedDraft as Prisma.InputJsonValue,
        publishedJson: syncedDraft as Prisma.InputJsonValue,
      },
    });
    await writeAuditLog({
      adminUserId: auth.ctx.userId,
      actorEmail: auth.ctx.email,
      action: "CMS_VISIBILITY_TOGGLED",
      entityType: "WebsiteSection",
      entityId: updated.id,
      summary: `Set visibility=${nextVis} on "${existing.title}"`,
      ipAddress: extractClientIp(req),
    });
    return NextResponse.json({ ok: true, data: updated });
  }

  // PUBLISH: sync draft -> published fields & mark page published
  const updated = await prisma.$transaction(async (tx) => {
    const sec = await tx.websiteSection.update({
      where: { id: existing.id },
      data: {
        eyebrow: nextDraft.eyebrow as string | null,
        headline: String(nextDraft.headline || existing.headline),
        subheadline: nextDraft.subheadline as string | null,
        body: nextDraft.body as string | null,
        ctaPrimaryLabel: nextDraft.ctaPrimaryLabel as string | null,
        ctaSecondaryLabel: nextDraft.ctaSecondaryLabel as string | null,
        mediaUrl: nextDraft.mediaUrl as string | null,
        mediaAlt: nextDraft.mediaAlt as string | null,
        isVisible: Boolean(nextDraft.isVisible),
        draftJson: nextDraft as Prisma.InputJsonValue,
        publishedJson: nextDraft as Prisma.InputJsonValue,
        status: PublishStatus.PUBLISHED,
      },
    });
    await tx.websitePage.update({
      where: { id: existing.pageId },
      data: {
        status: PublishStatus.PUBLISHED,
        publishedAt: new Date(),
        updatedById: auth.ctx.userId,
      },
    });
    return sec;
  });

  await writeAuditLog({
    adminUserId: auth.ctx.userId,
    actorEmail: auth.ctx.email,
    action: "CMS_SECTION_PUBLISHED",
    entityType: "WebsiteSection",
    entityId: updated.id,
    summary: `Published CMS section "${existing.title}"`,
    ipAddress: extractClientIp(req),
  });

  return NextResponse.json({ ok: true, data: updated });
}
