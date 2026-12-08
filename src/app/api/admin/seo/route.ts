import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdminApiAuth } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";
import { extractClientIp } from "@/lib/rate-limit";
import { cleanOptionalText, parseJsonBody, seoUpsertSchema } from "@/lib/validation";

export async function GET(req: NextRequest) {
  const auth = await requireAdminApiAuth(req);
  if (!auth.ok) return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });

  const rows = await prisma.sEOSettings.findMany({ orderBy: { pageSlug: "asc" } });
  return NextResponse.json({ ok: true, data: rows });
}

export async function PUT(req: NextRequest) {
  const auth = await requireAdminApiAuth(req);
  if (!auth.ok) return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });

  const bodyResult = await parseJsonBody(req);
  if (!bodyResult.ok) {
    return NextResponse.json({ ok: false, error: bodyResult.error }, { status: 400 });
  }
  const parsed = seoUpsertSchema.safeParse(bodyResult.data);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message || "Invalid SEO payload." },
      { status: 400 },
    );
  }

  const d = parsed.data;
  const saved = await prisma.sEOSettings.upsert({
    where: { pageSlug: d.pageSlug },
    update: {
      title: d.title,
      metaDescription: d.metaDescription,
      ogTitle: cleanOptionalText(d.ogTitle),
      ogDescription: cleanOptionalText(d.ogDescription),
      ogImageUrl: cleanOptionalText(d.ogImageUrl),
      canonicalPath: cleanOptionalText(d.canonicalPath),
      robotsIndex: d.robotsIndex,
      robotsFollow: d.robotsFollow,
    },
    create: {
      pageSlug: d.pageSlug,
      title: d.title,
      metaDescription: d.metaDescription,
      ogTitle: cleanOptionalText(d.ogTitle),
      ogDescription: cleanOptionalText(d.ogDescription),
      ogImageUrl: cleanOptionalText(d.ogImageUrl),
      canonicalPath: cleanOptionalText(d.canonicalPath),
      robotsIndex: d.robotsIndex,
      robotsFollow: d.robotsFollow,
    },
  });

  await writeAuditLog({
    adminUserId: auth.ctx.userId,
    actorEmail: auth.ctx.email,
    action: "SEO_SETTINGS_UPDATED",
    entityType: "SEOSettings",
    entityId: saved.id,
    summary: `Updated SEO metadata for route "${saved.pageSlug}"`,
    ipAddress: extractClientIp(req),
  });

  return NextResponse.json({ ok: true, data: saved });
}
