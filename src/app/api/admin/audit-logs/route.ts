import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdminApiAuth } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const auth = await requireAdminApiAuth(req);
  if (!auth.ok) return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });

  const limitParam = Number(req.nextUrl.searchParams.get("limit") || "100");
  const take = Number.isFinite(limitParam) ? Math.min(250, Math.max(10, limitParam)) : 100;

  const logs = await prisma.auditLog.findMany({
    orderBy: { createdAt: "desc" },
    take,
  });

  return NextResponse.json({ ok: true, data: logs });
}
