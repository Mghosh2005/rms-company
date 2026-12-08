import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdminApiAuth } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";
import { extractClientIp } from "@/lib/rate-limit";
import { cleanOptionalText, parseJsonBody, pricingPlanSchema } from "@/lib/validation";

export async function GET(req: NextRequest) {
  const auth = await requireAdminApiAuth(req);
  if (!auth.ok) return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });

  const plans = await prisma.pricingPlan.findMany({
    orderBy: { sortOrder: "asc" },
    include: { features: { orderBy: { sortOrder: "asc" } } },
  });
  return NextResponse.json({ ok: true, data: plans });
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminApiAuth(req);
  if (!auth.ok) return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });

  const bodyResult = await parseJsonBody(req);
  if (!bodyResult.ok) {
    return NextResponse.json({ ok: false, error: bodyResult.error }, { status: 400 });
  }
  const parsed = pricingPlanSchema.safeParse(bodyResult.data);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message || "Invalid plan payload." },
      { status: 400 },
    );
  }

  const d = parsed.data;
  const created = await prisma.pricingPlan.create({
    data: {
      slug: d.slug,
      name: d.name,
      tagline: d.tagline,
      monthlyPriceLabel: d.monthlyPriceLabel,
      setupFeeLabel: d.setupFeeLabel,
      targetAudience: d.targetAudience,
      badge: cleanOptionalText(d.badge),
      ctaLabel: "Contact RMS", // Non-negotiable direct-sales button text
      thirdPartyNote: cleanOptionalText(d.thirdPartyNote),
      isFeatured: d.isFeatured,
      isActive: d.isActive,
      sortOrder: d.sortOrder,
      features: {
        create: d.features.map((f, idx) => ({
          label: f.label,
          isIncluded: f.isIncluded,
          sortOrder: idx + 1,
        })),
      },
    },
    include: { features: { orderBy: { sortOrder: "asc" } } },
  });

  await writeAuditLog({
    adminUserId: auth.ctx.userId,
    actorEmail: auth.ctx.email,
    action: "PRICING_PLAN_CREATED",
    entityType: "PricingPlan",
    entityId: created.id,
    summary: `Created pricing plan ${created.name} (${created.monthlyPriceLabel})`,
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
  const parsed = pricingPlanSchema.safeParse(bodyResult.data);
  if (!parsed.success || !parsed.data.id) {
    return NextResponse.json(
      { ok: false, error: parsed.error?.issues[0]?.message || "Plan id and valid fields required." },
      { status: 400 },
    );
  }

  const d = parsed.data;
  const updated = await prisma.$transaction(async (tx) => {
    await tx.planFeature.deleteMany({ where: { planId: d.id! } });
    return tx.pricingPlan.update({
      where: { id: d.id! },
      data: {
        slug: d.slug,
        name: d.name,
        tagline: d.tagline,
        monthlyPriceLabel: d.monthlyPriceLabel,
        setupFeeLabel: d.setupFeeLabel,
        targetAudience: d.targetAudience,
        badge: cleanOptionalText(d.badge),
        ctaLabel: "Contact RMS",
        thirdPartyNote: cleanOptionalText(d.thirdPartyNote),
        isFeatured: d.isFeatured,
        isActive: d.isActive,
        sortOrder: d.sortOrder,
        features: {
          create: d.features.map((f, idx) => ({
            label: f.label,
            isIncluded: f.isIncluded,
            sortOrder: idx + 1,
          })),
        },
      },
      include: { features: { orderBy: { sortOrder: "asc" } } },
    });
  });

  await writeAuditLog({
    adminUserId: auth.ctx.userId,
    actorEmail: auth.ctx.email,
    action: "PRICING_PLAN_UPDATED",
    entityType: "PricingPlan",
    entityId: updated.id,
    summary: `Updated pricing plan ${updated.name} (${updated.monthlyPriceLabel})`,
    ipAddress: extractClientIp(req),
  });

  return NextResponse.json({ ok: true, data: updated });
}

export async function DELETE(req: NextRequest) {
  const auth = await requireAdminApiAuth(req);
  if (!auth.ok) return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });

  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ ok: false, error: "Plan id required." }, { status: 400 });

  const deleted = await prisma.pricingPlan.delete({ where: { id } });
  await writeAuditLog({
    adminUserId: auth.ctx.userId,
    actorEmail: auth.ctx.email,
    action: "PRICING_PLAN_DELETED",
    entityType: "PricingPlan",
    entityId: id,
    summary: `Deleted pricing plan ${deleted.name}`,
    ipAddress: extractClientIp(req),
  });

  return NextResponse.json({ ok: true });
}
