import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdminApiAuth } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";
import { extractClientIp } from "@/lib/rate-limit";
import { getPublicCompanySettings } from "@/lib/cms";
import { cleanOptionalText, companySettingsSchema, parseJsonBody } from "@/lib/validation";

export async function GET(req: NextRequest) {
  const auth = await requireAdminApiAuth(req);
  if (!auth.ok) return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });

  const settings = await getPublicCompanySettings();
  return NextResponse.json({ ok: true, data: settings });
}

export async function PUT(req: NextRequest) {
  const auth = await requireAdminApiAuth(req);
  if (!auth.ok) return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });

  const bodyResult = await parseJsonBody(req);
  if (!bodyResult.ok) {
    return NextResponse.json({ ok: false, error: bodyResult.error }, { status: 400 });
  }
  const parsed = companySettingsSchema.safeParse(bodyResult.data);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message || "Invalid company settings." },
      { status: 400 },
    );
  }

  const d = parsed.data;
  const payload = {
    companyName: d.companyName,
    tagline: d.tagline,
    logoUrl: cleanOptionalText(d.logoUrl),
    darkLogoUrl: cleanOptionalText(d.darkLogoUrl),
    companyEmail: cleanOptionalText(d.companyEmail),
    salesEmail: cleanOptionalText(d.salesEmail),
    supportEmail: cleanOptionalText(d.supportEmail),
    phone: cleanOptionalText(d.phone),
    whatsappNumber: cleanOptionalText(d.whatsappNumber),
    whatsappDefaultMessage: cleanOptionalText(d.whatsappDefaultMessage),
    address: cleanOptionalText(d.address),
    workingHours: cleanOptionalText(d.workingHours),
    mapUrl: cleanOptionalText(d.mapUrl),
    timezone: d.timezone,
    canonicalBaseUrl: cleanOptionalText(d.canonicalBaseUrl),
    liveDemoUrl: cleanOptionalText(d.liveDemoUrl),
    guestStorefrontDemoUrl: cleanOptionalText(d.guestStorefrontDemoUrl),
    twitterUrl: cleanOptionalText(d.twitterUrl),
    linkedinUrl: cleanOptionalText(d.linkedinUrl),
    instagramUrl: cleanOptionalText(d.instagramUrl),
    youtubeUrl: cleanOptionalText(d.youtubeUrl),
    footerDescription: cleanOptionalText(d.footerDescription),
    copyrightText: cleanOptionalText(d.copyrightText),
  };

  const updated = await prisma.companySettings.upsert({
    where: { id: "company_default" },
    update: payload,
    create: { id: "company_default", ...payload },
  });

  await writeAuditLog({
    adminUserId: auth.ctx.userId,
    actorEmail: auth.ctx.email,
    action: "COMPANY_SETTINGS_UPDATED",
    entityType: "CompanySettings",
    entityId: updated.id,
    summary: "Updated company settings and contact channels.",
    ipAddress: extractClientIp(req),
  });

  return NextResponse.json({ ok: true, data: updated });
}
