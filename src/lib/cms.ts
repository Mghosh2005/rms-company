import type { Metadata } from "next";
import { PublishStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import { resolveVerifiedAdminSession } from "@/lib/auth";

export interface ResolvedSection {
  id: string;
  sectionKey: string;
  title: string;
  eyebrow: string | null;
  headline: string;
  subheadline: string | null;
  body: string | null;
  ctaPrimaryLabel: string | null;
  ctaSecondaryLabel: string | null;
  mediaUrl: string | null;
  mediaAlt: string | null;
  isVisible: boolean;
  status: PublishStatus;
  sortOrder: number;
}

export function resolvePublicSiteBaseUrl(canonicalBaseUrl?: string | null): string {
  const candidates = [
    canonicalBaseUrl,
    process.env.NEXT_PUBLIC_SITE_URL,
    process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : null,
    process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : null,
  ];
  for (const c of candidates) {
    const clean = c?.trim().replace(/\/+$/, "");
    if (clean && /^https?:\/\/.+/i.test(clean)) {
      return clean;
    }
  }
  return "";
}

export async function getPublicCompanySettings() {
  const settings = await prisma.companySettings.findUnique({
    where: { id: "company_default" },
  });

  if (settings) return settings;

  return {
    id: "company_default",
    companyName: "RMS",
    tagline: "The intelligence behind every great service.",
    logoUrl: "/branding/rms-icon.png",
    darkLogoUrl: "/branding/rms-logo.png",
    companyEmail: null,
    salesEmail: null,
    supportEmail: null,
    phone: null,
    whatsappNumber: null,
    whatsappDefaultMessage: "Hello RMS team, we would like to discuss RMS for our food business.",
    address: null,
    workingHours: null,
    mapUrl: null,
    timezone: "Asia/Kolkata",
    canonicalBaseUrl: process.env.NEXT_PUBLIC_SITE_URL || "",
    liveDemoUrl:
      process.env.NEXT_PUBLIC_RMS_DEMO_URL ||
      "https://restaurant-management-system-one-kappa.vercel.app",
    guestStorefrontDemoUrl:
      "https://restaurant-management-system-one-kappa.vercel.app/order/brew-and-crumb",
    twitterUrl: null,
    linkedinUrl: null,
    instagramUrl: null,
    youtubeUrl: null,
    footerDescription:
      "An intelligent operating platform connecting customer interactions, kitchen execution, billing, inventory, and analytics for modern food businesses.",
    copyrightText: "© 2026 RMS — Restaurant Management System.",
    updatedAt: new Date(),
  };
}

export async function getPageSections(
  pageSlug: string,
  previewRequested = false,
): Promise<Record<string, ResolvedSection>> {
  let allowDraftPreview = false;
  if (previewRequested) {
    const admin = await resolveVerifiedAdminSession();
    allowDraftPreview = Boolean(admin);
  }

  const page = await prisma.websitePage.findUnique({
    where: { slug: pageSlug },
    include: {
      sections: {
        orderBy: { sortOrder: "asc" },
      },
    },
  });

  if (!page) return {};

  const map: Record<string, ResolvedSection> = {};
  for (const s of page.sections) {
    const sourceJson = allowDraftPreview
      ? ((s.draftJson as Record<string, unknown> | null) ?? (s.publishedJson as Record<string, unknown> | null))
      : (s.publishedJson as Record<string, unknown> | null);

    const isVisible =
      typeof sourceJson?.isVisible === "boolean" ? sourceJson.isVisible : s.isVisible;

    map[s.sectionKey] = {
      id: s.id,
      sectionKey: s.sectionKey,
      title: s.title,
      eyebrow: (sourceJson?.eyebrow as string | null | undefined) ?? s.eyebrow,
      headline: (sourceJson?.headline as string | undefined) ?? s.headline,
      subheadline: (sourceJson?.subheadline as string | null | undefined) ?? s.subheadline,
      body: (sourceJson?.body as string | null | undefined) ?? s.body,
      ctaPrimaryLabel:
        (sourceJson?.ctaPrimaryLabel as string | null | undefined) ?? s.ctaPrimaryLabel,
      ctaSecondaryLabel:
        (sourceJson?.ctaSecondaryLabel as string | null | undefined) ?? s.ctaSecondaryLabel,
      mediaUrl: (sourceJson?.mediaUrl as string | null | undefined) ?? s.mediaUrl,
      mediaAlt: (sourceJson?.mediaAlt as string | null | undefined) ?? s.mediaAlt,
      isVisible,
      status: s.status,
      sortOrder: s.sortOrder,
    };
  }

  return map;
}

export async function getPublicPricingCatalog() {
  const [plans, addOns] = await Promise.all([
    prisma.pricingPlan.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
      include: {
        features: { orderBy: { sortOrder: "asc" } },
      },
    }),
    prisma.addOn.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
      include: {
        planLinks: {
          include: {
            plan: { select: { id: true, slug: true, name: true } },
          },
        },
      },
    }),
  ]);
  return { plans, addOns };
}

export async function getPublicFeaturesCatalog() {
  return prisma.feature.findMany({
    where: { isActive: true },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });
}

export async function getPublicFaqs() {
  return prisma.fAQ.findMany({
    where: { isPublished: true },
    orderBy: { sortOrder: "asc" },
  });
}

export async function getPublishedTestimonials() {
  return prisma.testimonial.findMany({
    where: { isPublished: true },
    orderBy: { sortOrder: "asc" },
  });
}

export async function buildPageMetadata(pageSlug: string, fallbackPath: string): Promise<Metadata> {
  const [seo, company] = await Promise.all([
    prisma.sEOSettings.findUnique({ where: { pageSlug } }),
    getPublicCompanySettings(),
  ]);

  const title = seo?.title || `${company.companyName} — ${company.tagline}`;
  const description =
    seo?.metaDescription ||
    company.footerDescription ||
    "An intelligent operating platform for modern food businesses.";

  const baseUrl = resolvePublicSiteBaseUrl(company.canonicalBaseUrl);
  let metadataBase: URL | undefined;
  let canonicalUrl: string | undefined;

  if (baseUrl && /^https?:\/\/.+/i.test(baseUrl)) {
    try {
      metadataBase = new URL(baseUrl);
      const path = seo?.canonicalPath || fallbackPath;
      canonicalUrl = new URL(path, metadataBase).toString();
    } catch {
      metadataBase = undefined;
    }
  }

  return {
    metadataBase,
    title,
    description,
    alternates: canonicalUrl ? { canonical: canonicalUrl } : undefined,
    openGraph: {
      title: seo?.ogTitle || title,
      description: seo?.ogDescription || description,
      url: canonicalUrl,
      siteName: company.companyName,
      type: "website",
      images: seo?.ogImageUrl ? [{ url: seo.ogImageUrl }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: seo?.ogTitle || title,
      description: seo?.ogDescription || description,
      images: seo?.ogImageUrl ? [seo.ogImageUrl] : undefined,
    },
    robots: {
      index: seo?.robotsIndex ?? true,
      follow: seo?.robotsFollow ?? true,
    },
  };
}
