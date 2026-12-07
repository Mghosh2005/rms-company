import React from "react";
import { prisma } from "@/lib/db";
import { ContentManager } from "@/components/admin/content-manager";

export default async function AdminContentPage() {
  const [pages, media] = await Promise.all([
    prisma.websitePage.findMany({
      orderBy: { slug: "asc" },
      include: { sections: { orderBy: { sortOrder: "asc" } } },
    }),
    prisma.mediaAsset.findMany({
      orderBy: { title: "asc" },
      select: { url: true, title: true },
    }),
  ]);

  const serialized = pages.map((p) => ({
    id: p.id,
    slug: p.slug,
    title: p.title,
    status: p.status,
    sections: p.sections.map((s) => ({
      id: s.id,
      sectionKey: s.sectionKey,
      title: s.title,
      eyebrow: s.eyebrow,
      headline: s.headline,
      subheadline: s.subheadline,
      body: s.body,
      ctaPrimaryLabel: s.ctaPrimaryLabel,
      ctaSecondaryLabel: s.ctaSecondaryLabel,
      mediaUrl: s.mediaUrl,
      mediaAlt: s.mediaAlt,
      isVisible: s.isVisible,
      status: s.status,
      draftJson: s.draftJson as Record<string, unknown> | null,
    })),
  }));

  return <ContentManager initialPages={serialized} mediaUrls={media} />;
}
