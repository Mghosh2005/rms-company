import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import {
  ADMIN_SESSION_COOKIE,
  getAdminCookieOptions,
  signAdminToken,
  verifySameOriginRequest,
} from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";
import { checkRateLimit, extractClientIp } from "@/lib/rate-limit";
import { parseJsonBody } from "@/lib/validation";

const loginSchema = z.object({
  email: z.string().trim().email("Valid email required"),
  password: z.string().min(1, "Password is required"),
});

export async function POST(req: NextRequest) {
  try {
    const originCheck = verifySameOriginRequest(req);
    if (!originCheck.ok) {
      return NextResponse.json({ ok: false, error: originCheck.error }, { status: originCheck.status });
    }

    const bodyResult = await parseJsonBody(req);
    if (!bodyResult.ok) {
      return NextResponse.json({ ok: false, error: bodyResult.error }, { status: 400 });
    }

    const parsed = loginSchema.safeParse(bodyResult.data);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: "Invalid email or password format." },
        { status: 400 },
      );
    }

    const email = parsed.data.email.toLowerCase();
    const ip = extractClientIp(req);
    const limit = await checkRateLimit(`admin-login:${ip}:${email}`, 15, 5 * 60_000);
    if (!limit.allowed) {
      return NextResponse.json(
        { ok: false, error: "Too many login attempts. Please wait before retrying." },
        { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } },
      );
    }

    const user = await prisma.adminUser.findUnique({ where: { email } });
    if (!user) {
      return NextResponse.json({ ok: false, error: "Invalid credentials." }, { status: 401 });
    }

    if (!user.isActive) {
      return NextResponse.json(
        { ok: false, error: "Administrator account is deactivated." },
        { status: 403 },
      );
    }

    const valid = await bcrypt.compare(parsed.data.password, user.passwordHash);
    if (!valid) {
      return NextResponse.json({ ok: false, error: "Invalid credentials." }, { status: 401 });
    }

    const tokenId = crypto.randomBytes(24).toString("hex");
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    const userAgent = req.headers.get("user-agent")?.slice(0, 240) ?? null;

    const [session] = await prisma.$transaction([
      prisma.adminSession.create({
        data: {
          adminUserId: user.id,
          tokenId,
          userAgent,
          ipAddress: ip,
          expiresAt,
        },
      }),
      prisma.adminUser.update({
        where: { id: user.id },
        data: { lastLoginAt: new Date() },
      }),
    ]);

    await writeAuditLog({
      adminUserId: user.id,
      actorEmail: user.email,
      action: "ADMIN_LOGIN",
      entityType: "AdminSession",
      entityId: session.id,
      summary: `Admin signed in (${user.role})`,
      ipAddress: ip,
    });

    const signedToken = signAdminToken({
      userId: user.id,
      sessionId: session.id,
      tokenId,
      role: user.role,
      sessionVersion: user.sessionVersion,
    });

    const res = NextResponse.json({
      ok: true,
      data: {
        userId: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
    res.cookies.set(ADMIN_SESSION_COOKIE, signedToken, getAdminCookieOptions(req));
    return res;
  } catch (err) {
    console.error("Admin login error:", err);
    return NextResponse.json(
      { ok: false, error: "Authentication service error." },
      { status: 500 },
    );
  }
}
