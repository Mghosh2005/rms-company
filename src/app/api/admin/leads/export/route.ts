import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdminApiAuth } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";
import { extractClientIp } from "@/lib/rate-limit";

function escapeCsvCell(value: unknown): string {
  const str = String(value ?? "");
  // Prevent CSV formula injection when opened in Excel/Sheets
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
}

export async function GET(req: NextRequest) {
  const auth = await requireAdminApiAuth(req);
  if (!auth.ok) return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });

  const leads = await prisma.lead.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      assignedTo: { select: { name: true, email: true } },
    },
  });

  const headers = [
    "Reference",
    "Contact Person",
    "Business Name",
    "Email",
    "Phone",
    "Business Type",
    "Outlets",
    "Interested Plan",
    "Interested Features",
    "Preferred Method",
    "Source",
    "Enquiry Type",
    "Status",
    "Assigned Advisor",
    "Next Follow-up",
    "Message",
    "Created At",
  ];

  const rows = leads.map((l) => [
    l.referenceCode,
    l.contactPerson,
    l.businessName,
    l.email,
    l.phone,
    l.businessType,
    l.outletsCount,
    l.interestedPlanName || "",
    l.interestedFeatures.join("; "),
    l.preferredContactMethod,
    l.source,
    l.enquiryType,
    l.status,
    l.assignedTo?.name || "",
    l.nextFollowUpAt ? l.nextFollowUpAt.toISOString() : "",
    l.message || "",
    l.createdAt.toISOString(),
  ]);

  const csv = [
    headers.map(escapeCsvCell).join(","),
    ...rows.map((r) => r.map(escapeCsvCell).join(",")),
  ].join("\r\n");

  await writeAuditLog({
    adminUserId: auth.ctx.userId,
    actorEmail: auth.ctx.email,
    action: "LEADS_CSV_EXPORT",
    entityType: "Lead",
    summary: `Exported ${leads.length} CRM leads to CSV.`,
    ipAddress: extractClientIp(req),
  });

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="rms-leads-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}
