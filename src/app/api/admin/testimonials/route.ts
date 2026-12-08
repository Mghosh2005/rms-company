import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdminApiAuth } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";
import { extractClientIp } from "@/lib/rate-limit";
import { cleanOptionalText, parseJsonBody, testimonialUpsertSchema } from "@/lib/validation";

export async function GET(req: NextRequest) {
  const auth = await requireAdminApiAuth(req);
  if (!auth.ok) return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });

  const rows = await prisma.testimonial.findMany({ orderBy: { sortOrder: "asc" } });
  return NextResponse.json({ ok: true, data: rows });
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminApiAuth(req);
  if (!auth.ok) return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });

  const bodyResult = await parseJsonBody(req);
  if (!bodyResult.ok) {
    return NextResponse.json({ ok: false, error: bodyResult.error }, { status: 400 });
  }
  const parsed = testimonialUpsertSchema.safeParse(bodyResult.data);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message || "Invalid testimonial payload." },
      { status: 400 },
    );
  }

  const d = parsed.data;
  const created = await prisma.testimonial.create({
    data: {
      authorName: d.authorName,
      authorRole: cleanOptionalText(d.authorRole),
      businessName: d.businessName,
      businessType: cleanOptionalText(d.businessType),
      quote: d.quote,
      rating: d.rating,
      isPublished: d.isPublished,
      sortOrder: d.sortOrder,
    },
  });

  await writeAuditLog({
    adminUserId: auth.ctx.userId,
    actorEmail: auth.ctx.email,
    action: "TESTIMONIAL_CREATED",
    entityType: "Testimonial",
    entityId: created.id,
    summary: `Added testimonial from ${created.businessName}`,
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
  const parsed = testimonialUpsertSchema.safeParse(bodyResult.data);
  if (!parsed.success || !parsed.data.id) {
    return NextResponse.json(
      { ok: false, error: parsed.error?.issues[0]?.message || "Testimonial id required." },
      { status: 400 },
    );
  }

  const d = parsed.data;
  const updated = await prisma.testimonial.update({
    where: { id: d.id! },
    data: {
      authorName: d.authorName,
      authorRole: cleanOptionalText(d.authorRole),
      businessName: d.businessName,
      businessType: cleanOptionalText(d.businessType),
      quote: d.quote,
      rating: d.rating,
      isPublished: d.isPublished,
      sortOrder: d.sortOrder,
    },
  });

  await writeAuditLog({
    adminUserId: auth.ctx.userId,
    actorEmail: auth.ctx.email,
    action: "TESTIMONIAL_UPDATED",
    entityType: "Testimonial",
    entityId: updated.id,
    summary: `Updated testimonial from ${updated.businessName} (published=${updated.isPublished})`,
    ipAddress: extractClientIp(req),
  });
  return NextResponse.json({ ok: true, data: updated });
}

export async function DELETE(req: NextRequest) {
  const auth = await requireAdminApiAuth(req);
  if (!auth.ok) return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });

  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ ok: false, error: "Testimonial id required." }, { status: 400 });

  await prisma.testimonial.delete({ where: { id } });
  await writeAuditLog({
    adminUserId: auth.ctx.userId,
    actorEmail: auth.ctx.email,
    action: "TESTIMONIAL_DELETED",
    entityType: "Testimonial",
    entityId: id,
    summary: `Deleted testimonial ${id}`,
    ipAddress: extractClientIp(req),
  });
  return NextResponse.json({ ok: true });
}
