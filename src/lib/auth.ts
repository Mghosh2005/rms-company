import crypto from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { AdminRole } from "@prisma/client";
import { prisma } from "@/lib/db";

export const ADMIN_SESSION_COOKIE = "rms_company_admin_session";

export interface AdminTokenPayload {
  userId: string;
  sessionId: string;
  tokenId: string;
  role: AdminRole;
  sessionVersion: number;
  exp: number;
}

export interface VerifiedAdminContext {
  userId: string;
  sessionId: string;
  email: string;
  name: string;
  role: AdminRole;
}

const globalForAuth = globalThis as unknown as {
  __rmsDevFallbackSecret?: string;
};

function getAuthSecret(): string {
  const secret = process.env.AUTH_SECRET?.trim();
  if (secret && secret.length >= 16) {
    return secret;
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "AUTH_SECRET environment variable must be configured (>= 16 characters; 32+ recommended) in production.",
    );
  }
  if (!globalForAuth.__rmsDevFallbackSecret) {
    globalForAuth.__rmsDevFallbackSecret = crypto.randomBytes(32).toString("hex");
  }
  return globalForAuth.__rmsDevFallbackSecret;
}

export function getAdminCookieOptions(req?: Request, maxAgeSeconds = 60 * 60 * 24 * 7) {
  const forwardedProto = req?.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
  const host = req?.headers.get("x-forwarded-host") || req?.headers.get("host") || "";
  const isLocalHttp =
    /^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(host) && forwardedProto !== "https";

  const isHttps =
    forwardedProto === "https" ||
    Boolean(req?.url.startsWith("https://")) ||
    process.env.VERCEL === "1" ||
    (process.env.NODE_ENV === "production" && !isLocalHttp);

  return {
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    secure: isHttps,
    maxAge: maxAgeSeconds,
  };
}

export function verifySameOriginRequest(
  req: Request,
): { ok: true } | { ok: false; status: number; error: string } {
  const method = req.method.toUpperCase();
  if (["GET", "HEAD", "OPTIONS"].includes(method)) {
    return { ok: true };
  }

  const fetchSite = req.headers.get("sec-fetch-site")?.toLowerCase();
  if (fetchSite === "cross-site") {
    return { ok: false, status: 403, error: "Cross-site state mutation rejected." };
  }

  const host = req.headers.get("x-forwarded-host") || req.headers.get("host");
  const origin = req.headers.get("origin");
  const referer = req.headers.get("referer");

  if (origin && host) {
    try {
      if (new URL(origin).host !== host) {
        return { ok: false, status: 403, error: "Cross-origin request rejected." };
      }
    } catch {
      return { ok: false, status: 403, error: "Invalid request origin." };
    }
  } else if (!origin && referer && host) {
    try {
      if (new URL(referer).host !== host) {
        return { ok: false, status: 403, error: "Cross-origin referer rejected." };
      }
    } catch {
      return { ok: false, status: 403, error: "Invalid request referer." };
    }
  }

  return { ok: true };
}

export function signAdminToken(
  payload: Omit<AdminTokenPayload, "exp">,
  ttlHours = 24 * 7,
): string {
  const fullPayload: AdminTokenPayload = {
    ...payload,
    exp: Date.now() + ttlHours * 60 * 60 * 1000,
  };
  const encoded = Buffer.from(JSON.stringify(fullPayload), "utf8").toString("base64url");
  const signature = crypto
    .createHmac("sha256", getAuthSecret())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${signature}`;
}

export function verifyAdminToken(rawToken: string | undefined): AdminTokenPayload | null {
  if (!rawToken) return null;
  const parts = rawToken.split(".");
  if (parts.length !== 2) return null;
  const [encoded, signature] = parts;
  if (!encoded || !signature) return null;

  const expected = crypto
    .createHmac("sha256", getAuthSecret())
    .update(encoded)
    .digest("base64url");

  const sigBuf = Buffer.from(signature);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8"),
    ) as AdminTokenPayload;
    if (!parsed.userId || !parsed.sessionId || !parsed.tokenId || parsed.exp < Date.now()) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export async function resolveVerifiedAdminSession(): Promise<VerifiedAdminContext | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  const parsed = verifyAdminToken(raw);
  if (!parsed) return null;

  const session = await prisma.adminSession.findUnique({
    where: { id: parsed.sessionId },
    include: { adminUser: true },
  });

  if (
    !session ||
    session.tokenId !== parsed.tokenId ||
    session.revokedAt !== null ||
    session.expiresAt.getTime() < Date.now()
  ) {
    return null;
  }

  const user = session.adminUser;
  if (!user || !user.isActive || user.sessionVersion !== parsed.sessionVersion) {
    return null;
  }

  return {
    userId: user.id,
    sessionId: session.id,
    email: user.email,
    name: user.name,
    role: user.role,
  };
}

export async function requireAdminPageAuth(
  allowedRoles?: AdminRole[],
): Promise<VerifiedAdminContext> {
  const ctx = await resolveVerifiedAdminSession();
  if (!ctx) {
    redirect("/admin/login");
  }
  if (allowedRoles && !allowedRoles.includes(ctx.role)) {
    redirect("/admin");
  }
  return ctx;
}

export async function requireAdminApiAuth(
  req: Request,
  allowedRoles?: AdminRole[],
): Promise<
  | { ok: true; ctx: VerifiedAdminContext }
  | { ok: false; status: number; error: string }
> {
  const originCheck = verifySameOriginRequest(req);
  if (!originCheck.ok) {
    return originCheck;
  }

  const ctx = await resolveVerifiedAdminSession();
  if (!ctx) {
    return { ok: false, status: 401, error: "Authentication required." };
  }
  if (allowedRoles && !allowedRoles.includes(ctx.role)) {
    return { ok: false, status: 403, error: "Insufficient permissions for this action." };
  }
  return { ok: true, ctx };
}
