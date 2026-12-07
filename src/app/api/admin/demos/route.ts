import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdminApiAuth } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const auth = await requireAdminApiAuth(req);
  if (!auth.ok) return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });

  const demos = await prisma.demoBooking.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      lead: {
        include: {
          assignedTo: { select: { id: true, name: true, email: true } },
        },
      },
      arrangedBy: { select: { id: true, name: true, email: true } },
    },
  });

  return NextResponse.json({ ok: true, data: demos });
}
