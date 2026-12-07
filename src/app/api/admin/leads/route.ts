import { NextResponse, type NextRequest } from "next/server";
import type { BusinessType, LeadSource, LeadStatus, Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requireAdminApiAuth } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const auth = await requireAdminApiAuth(req);
  if (!auth.ok) return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });

  const q = req.nextUrl.searchParams.get("q")?.trim();
  const status = req.nextUrl.searchParams.get("status")?.trim() as LeadStatus | undefined;
  const source = req.nextUrl.searchParams.get("source")?.trim() as LeadSource | undefined;
  const businessType = req.nextUrl.searchParams.get("businessType")?.trim() as
    | BusinessType
    | undefined;

  const where: Prisma.LeadWhereInput = {};
  if (status) where.status = status;
  if (source) where.source = source;
  if (businessType) where.businessType = businessType;
  if (q) {
    where.OR = [
      { contactPerson: { contains: q, mode: "insensitive" } },
      { businessName: { contains: q, mode: "insensitive" } },
      { email: { contains: q, mode: "insensitive" } },
      { phone: { contains: q, mode: "insensitive" } },
      { referenceCode: { contains: q, mode: "insensitive" } },
    ];
  }

  const leads = await prisma.lead.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: {
      assignedTo: { select: { id: true, name: true, email: true } },
      interestedPlan: { select: { id: true, name: true, slug: true } },
      demoRequest: true,
      notes: { orderBy: { createdAt: "desc" } },
      activities: { orderBy: { createdAt: "desc" }, take: 25 },
    },
  });

  return NextResponse.json({ ok: true, data: leads });
}
