import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import {
  ADMIN_SESSION_COOKIE,
  getAdminCookieOptions,
  resolveVerifiedAdminSession,
  verifySameOriginRequest,
} from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";
import { extractClientIp } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  const originCheck = verifySameOriginRequest(req);
  if (!originCheck.ok) {
    return NextResponse.json({ ok: false, error: originCheck.error }, { status: originCheck.status });
  }

  const ctx = await resolveVerifiedAdminSession();
  if (ctx) {
    await prisma.adminSession
      .update({
        where: { id: ctx.sessionId },
        data: { revokedAt: new Date() },
      })
      .catch(() => {});

    await writeAuditLog({
      adminUserId: ctx.userId,
      actorEmail: ctx.email,
      action: "ADMIN_LOGOUT",
      entityType: "AdminSession",
      entityId: ctx.sessionId,
      summary: "Admin signed out and revoked session.",
      ipAddress: extractClientIp(req),
    });
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_SESSION_COOKIE, "", getAdminCookieOptions(req, 0));
  return res;
}
