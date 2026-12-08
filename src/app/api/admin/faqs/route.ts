import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdminApiAuth } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";
import { extractClientIp } from "@/lib/rate-limit";
import { faqUpsertSchema, parseJsonBody } from "@/lib/validation";

export async function GET(req: NextRequest) {
  const auth = await requireAdminApiAuth(req);
  if (!auth.ok) return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });

  const faqs = await prisma.fAQ.findMany({ orderBy: { sortOrder: "asc" } });
  return NextResponse.json({ ok: true, data: faqs });
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminApiAuth(req);
  if (!auth.ok) return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });

  const bodyResult = await parseJsonBody(req);
  if (!bodyResult.ok) {
    return NextResponse.json({ ok: false, error: bodyResult.error }, { status: 400 });
  }
  const parsed = faqUpsertSchema.safeParse(bodyResult.data);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message || "Invalid FAQ payload." },
      { status: 400 },
    );
  }

  const created = await prisma.fAQ.create({ data: parsed.data });
  await writeAuditLog({
    adminUserId: auth.ctx.userId,
    actorEmail: auth.ctx.email,
    action: "FAQ_CREATED",
    entityType: "FAQ",
    entityId: created.id,
    summary: `Created FAQ "${created.question.slice(0, 60)}"`,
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
  const parsed = faqUpsertSchema.safeParse(bodyResult.data);
  if (!parsed.success || !parsed.data.id) {
    return NextResponse.json(
      { ok: false, error: parsed.error?.issues[0]?.message || "FAQ id required." },
      { status: 400 },
    );
  }

  const { id, ...rest } = parsed.data;
  const updated = await prisma.fAQ.update({ where: { id }, data: rest });
  await writeAuditLog({
    adminUserId: auth.ctx.userId,
    actorEmail: auth.ctx.email,
    action: "FAQ_UPDATED",
    entityType: "FAQ",
    entityId: updated.id,
    summary: `Updated FAQ "${updated.question.slice(0, 60)}"`,
    ipAddress: extractClientIp(req),
  });
  return NextResponse.json({ ok: true, data: updated });
}

export async function DELETE(req: NextRequest) {
  const auth = await requireAdminApiAuth(req);
  if (!auth.ok) return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });

  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ ok: false, error: "FAQ id required." }, { status: 400 });

  await prisma.fAQ.delete({ where: { id } });
  await writeAuditLog({
    adminUserId: auth.ctx.userId,
    actorEmail: auth.ctx.email,
    action: "FAQ_DELETED",
    entityType: "FAQ",
    entityId: id,
    summary: `Deleted FAQ ${id}`,
    ipAddress: extractClientIp(req),
  });
  return NextResponse.json({ ok: true });
}
