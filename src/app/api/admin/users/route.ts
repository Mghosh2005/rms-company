import bcrypt from "bcryptjs";
import { NextResponse, type NextRequest } from "next/server";
import { AdminRole } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requireAdminApiAuth } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";
import { extractClientIp } from "@/lib/rate-limit";
import { adminUserUpsertSchema, parseJsonBody } from "@/lib/validation";

export async function GET(req: NextRequest) {
  const auth = await requireAdminApiAuth(req, [AdminRole.SUPER_ADMIN]);
  if (!auth.ok) return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });

  const users = await prisma.adminUser.findMany({
    orderBy: [{ role: "asc" }, { createdAt: "asc" }],
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      isActive: true,
      lastLoginAt: true,
      createdAt: true,
    },
  });
  return NextResponse.json({ ok: true, data: users });
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminApiAuth(req, [AdminRole.SUPER_ADMIN]);
  if (!auth.ok) return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });

  const bodyResult = await parseJsonBody(req);
  if (!bodyResult.ok) {
    return NextResponse.json({ ok: false, error: bodyResult.error }, { status: 400 });
  }
  const parsed = adminUserUpsertSchema.safeParse(bodyResult.data);
  if (!parsed.success || !parsed.data.password) {
    return NextResponse.json(
      { ok: false, error: parsed.error?.issues[0]?.message || "Name, email, role, and password (>=8 chars) required." },
      { status: 400 },
    );
  }

  const d = parsed.data;
  const email = d.email.toLowerCase();
  const existing = await prisma.adminUser.findUnique({ where: { email } });
  if (existing) {
    return NextResponse.json({ ok: false, error: "An admin with that email already exists." }, { status: 409 });
  }

  const passwordHash = await bcrypt.hash(d.password!, 12);
  const created = await prisma.adminUser.create({
    data: {
      name: d.name,
      email,
      role: d.role,
      isActive: d.isActive,
      passwordHash,
    },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      isActive: true,
      createdAt: true,
    },
  });

  await writeAuditLog({
    adminUserId: auth.ctx.userId,
    actorEmail: auth.ctx.email,
    action: "ADMIN_USER_CREATED",
    entityType: "AdminUser",
    entityId: created.id,
    summary: `Provisioned ${created.role} user ${created.email}`,
    ipAddress: extractClientIp(req),
  });

  return NextResponse.json({ ok: true, data: created }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const auth = await requireAdminApiAuth(req, [AdminRole.SUPER_ADMIN]);
  if (!auth.ok) return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });

  const bodyResult = await parseJsonBody(req);
  if (!bodyResult.ok) {
    return NextResponse.json({ ok: false, error: bodyResult.error }, { status: 400 });
  }
  const parsed = adminUserUpsertSchema.safeParse(bodyResult.data);
  if (!parsed.success || !parsed.data.id) {
    return NextResponse.json(
      { ok: false, error: parsed.error?.issues[0]?.message || "User id and fields required." },
      { status: 400 },
    );
  }

  const d = parsed.data;
  if (d.id === auth.ctx.userId && (!d.isActive || d.role !== AdminRole.SUPER_ADMIN)) {
    return NextResponse.json(
      { ok: false, error: "You cannot deactivate or demote your own active SUPER_ADMIN session." },
      { status: 400 },
    );
  }

  const updateData: Record<string, unknown> = {
    name: d.name,
    email: d.email.toLowerCase(),
    role: d.role,
    isActive: d.isActive,
  };

  let bumpSession = !d.isActive;
  if (d.password && d.password.trim().length >= 8) {
    updateData.passwordHash = await bcrypt.hash(d.password, 12);
    bumpSession = true;
  }

  if (bumpSession) {
    updateData.sessionVersion = { increment: 1 };
  }

  const updated = await prisma.adminUser.update({
    where: { id: d.id },
    data: updateData,
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      isActive: true,
      lastLoginAt: true,
    },
  });

  if (bumpSession) {
    await prisma.adminSession.updateMany({
      where: { adminUserId: updated.id, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  await writeAuditLog({
    adminUserId: auth.ctx.userId,
    actorEmail: auth.ctx.email,
    action: "ADMIN_USER_UPDATED",
    entityType: "AdminUser",
    entityId: updated.id,
    summary: `Updated admin ${updated.email} (role=${updated.role}, active=${updated.isActive})`,
    ipAddress: extractClientIp(req),
  });

  return NextResponse.json({ ok: true, data: updated });
}
