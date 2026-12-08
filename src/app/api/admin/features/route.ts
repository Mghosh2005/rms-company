import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdminApiAuth } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";
import { extractClientIp } from "@/lib/rate-limit";
import { cleanOptionalText, featureUpsertSchema, parseJsonBody } from "@/lib/validation";

export async function GET(req: NextRequest) {
  const auth = await requireAdminApiAuth(req);
  if (!auth.ok) return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });

  const features = await prisma.feature.findMany({
    orderBy: [{ category: "asc" }, { sortOrder: "asc" }],
  });
  return NextResponse.json({ ok: true, data: features });
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminApiAuth(req);
  if (!auth.ok) return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });

  const bodyResult = await parseJsonBody(req);
  if (!bodyResult.ok) {
    return NextResponse.json({ ok: false, error: bodyResult.error }, { status: 400 });
  }
  const parsed = featureUpsertSchema.safeParse(bodyResult.data);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message || "Invalid feature payload." },
      { status: 400 },
    );
  }

  const d = parsed.data;
  const created = await prisma.feature.create({
    data: {
      slug: d.slug,
      name: d.name,
      category: d.category,
      description: d.description,
      businessBenefit: d.businessBenefit,
      availabilityStatus: d.availabilityStatus,
      imageUrl: cleanOptionalText(d.imageUrl),
      imageAlt: cleanOptionalText(d.imageAlt),
      moduleRef: cleanOptionalText(d.moduleRef),
      isHighlighted: d.isHighlighted,
      isActive: d.isActive,
      sortOrder: d.sortOrder,
    },
  });

  await writeAuditLog({
    adminUserId: auth.ctx.userId,
    actorEmail: auth.ctx.email,
    action: "FEATURE_CREATED",
    entityType: "Feature",
    entityId: created.id,
    summary: `Created feature ${created.name} (${created.availabilityStatus})`,
    ipAddress: extractClientIp(req),
  });

  return NextResponse.json({ ok: true, data: created }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const auth = await requireAdminApiAuth(req);
  if (!auth.ok) return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });

  const bodyResult = await parseJsonBody(req);
  if (!bodyResult.ok) {
    return NextResponse.json({ ok: false, error: bodyResult.error }, { status: 400 });
  }
  const parsed = featureUpsertSchema.safeParse(bodyResult.data);
  if (!parsed.success || !parsed.data.id) {
    return NextResponse.json(
      { ok: false, error: parsed.error?.issues[0]?.message || "Feature id and fields required." },
      { status: 400 },
    );
  }

  const d = parsed.data;
  const updated = await prisma.feature.update({
    where: { id: d.id! },
    data: {
      slug: d.slug,
      name: d.name,
      category: d.category,
      description: d.description,
      businessBenefit: d.businessBenefit,
      availabilityStatus: d.availabilityStatus,
      imageUrl: cleanOptionalText(d.imageUrl),
      imageAlt: cleanOptionalText(d.imageAlt),
      moduleRef: cleanOptionalText(d.moduleRef),
      isHighlighted: d.isHighlighted,
      isActive: d.isActive,
      sortOrder: d.sortOrder,
    },
  });

  await writeAuditLog({
    adminUserId: auth.ctx.userId,
    actorEmail: auth.ctx.email,
    action: "FEATURE_UPDATED",
    entityType: "Feature",
    entityId: updated.id,
    summary: `Updated feature ${updated.name} (${updated.availabilityStatus})`,
    ipAddress: extractClientIp(req),
  });

  return NextResponse.json({ ok: true, data: updated });
}

export async function DELETE(req: NextRequest) {
  const auth = await requireAdminApiAuth(req);
  if (!auth.ok) return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });

  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ ok: false, error: "Feature id required." }, { status: 400 });

  const deleted = await prisma.feature.delete({ where: { id } });
  await writeAuditLog({
    adminUserId: auth.ctx.userId,
    actorEmail: auth.ctx.email,
    action: "FEATURE_DELETED",
    entityType: "Feature",
    entityId: id,
    summary: `Deleted feature ${deleted.name}`,
    ipAddress: extractClientIp(req),
  });

  return NextResponse.json({ ok: true });
}
