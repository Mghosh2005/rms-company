import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdminApiAuth } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";
import { extractClientIp } from "@/lib/rate-limit";
import { addOnUpsertSchema, parseJsonBody } from "@/lib/validation";

export async function GET(req: NextRequest) {
  const auth = await requireAdminApiAuth(req);
  if (!auth.ok) return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });

  const addons = await prisma.addOn.findMany({
    orderBy: { sortOrder: "asc" },
    include: {
      planLinks: { include: { plan: { select: { id: true, name: true, slug: true } } } },
    },
  });
  return NextResponse.json({ ok: true, data: addons });
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminApiAuth(req);
  if (!auth.ok) return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });

  const bodyResult = await parseJsonBody(req);
  if (!bodyResult.ok) {
    return NextResponse.json({ ok: false, error: bodyResult.error }, { status: 400 });
  }
  const parsed = addOnUpsertSchema.safeParse(bodyResult.data);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message || "Invalid add-on payload." },
      { status: 400 },
    );
  }

  const d = parsed.data;
  const created = await prisma.addOn.create({
    data: {
      slug: d.slug,
      name: d.name,
      description: d.description,
      priceLabel: d.priceLabel,
      billingFrequency: d.billingFrequency,
      availabilityStatus: d.availabilityStatus,
      isActive: d.isActive,
      sortOrder: d.sortOrder,
      planLinks: {
        create: d.planIds.map((planId) => ({ planId })),
      },
    },
    include: {
      planLinks: { include: { plan: { select: { id: true, name: true, slug: true } } } },
    },
  });

  await writeAuditLog({
    adminUserId: auth.ctx.userId,
    actorEmail: auth.ctx.email,
    action: "ADDON_CREATED",
    entityType: "AddOn",
    entityId: created.id,
    summary: `Created add-on ${created.name} (${created.availabilityStatus})`,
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
  const parsed = addOnUpsertSchema.safeParse(bodyResult.data);
  if (!parsed.success || !parsed.data.id) {
    return NextResponse.json(
      { ok: false, error: parsed.error?.issues[0]?.message || "Add-on id and fields required." },
      { status: 400 },
    );
  }

  const d = parsed.data;
  const updated = await prisma.$transaction(async (tx) => {
    await tx.addOnPlan.deleteMany({ where: { addOnId: d.id! } });
    return tx.addOn.update({
      where: { id: d.id! },
      data: {
        slug: d.slug,
        name: d.name,
        description: d.description,
        priceLabel: d.priceLabel,
        billingFrequency: d.billingFrequency,
        availabilityStatus: d.availabilityStatus,
        isActive: d.isActive,
        sortOrder: d.sortOrder,
        planLinks: {
          create: d.planIds.map((planId) => ({ planId })),
        },
      },
      include: {
        planLinks: { include: { plan: { select: { id: true, name: true, slug: true } } } },
      },
    });
  });

  await writeAuditLog({
    adminUserId: auth.ctx.userId,
    actorEmail: auth.ctx.email,
    action: "ADDON_UPDATED",
    entityType: "AddOn",
    entityId: updated.id,
    summary: `Updated add-on ${updated.name} (${updated.availabilityStatus})`,
    ipAddress: extractClientIp(req),
  });

  return NextResponse.json({ ok: true, data: updated });
}

export async function DELETE(req: NextRequest) {
  const auth = await requireAdminApiAuth(req);
  if (!auth.ok) return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });

  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ ok: false, error: "Add-on id required." }, { status: 400 });

  const deleted = await prisma.addOn.delete({ where: { id } });
  await writeAuditLog({
    adminUserId: auth.ctx.userId,
    actorEmail: auth.ctx.email,
    action: "ADDON_DELETED",
    entityType: "AddOn",
    entityId: id,
    summary: `Deleted add-on ${deleted.name}`,
    ipAddress: extractClientIp(req),
  });

  return NextResponse.json({ ok: true });
}
