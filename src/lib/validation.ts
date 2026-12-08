import {
  AddOnFrequency,
  AdminRole,
  BusinessType,
  ContactMethod,
  DemoRequestStatus,
  EnquiryType,
  FeatureAvailability,
  FeatureCategory,
  LeadSource,
  LeadStatus,
  MediaCategory,
} from "@prisma/client";
import { z } from "zod";

export const BUSINESS_TYPE_LABELS: Record<BusinessType, string> = {
  FOOD_TRUCK: "Food truck",
  CAFE: "Café",
  RESTAURANT: "Restaurant",
  PREMIUM_RESTAURANT: "Premium restaurant",
  RESTAURANT_CHAIN: "Restaurant chain",
  OTHER: "Other",
};

export const CONTACT_METHOD_LABELS: Record<ContactMethod, string> = {
  PHONE: "Phone Call",
  WHATSAPP: "WhatsApp",
  EMAIL: "Email",
};

export const LEAD_STATUS_LABELS: Record<LeadStatus, string> = {
  NEW: "New",
  CONTACTED: "Contacted",
  DEMO_ARRANGED: "Demo Arranged",
  DEMO_COMPLETED: "Demo Completed",
  PROPOSAL_SENT: "Proposal Sent",
  NEGOTIATION: "Negotiation",
  CONVERTED: "Converted",
  NOT_INTERESTED: "Not Interested",
};

export const DEMO_STATUS_LABELS: Record<DemoRequestStatus, string> = {
  REQUESTED: "Requested (Lead)",
  CONTACTED: "Contacted",
  ARRANGED_MANUALLY: "Demo Arranged Manually",
  COMPLETED: "Demo Completed",
  CANCELLED: "Cancelled",
};

export const FEATURE_CATEGORY_LABELS: Record<FeatureCategory, string> = {
  CUSTOMER_EXPERIENCE: "Customer Experience",
  RESTAURANT_OPERATIONS: "Restaurant Operations",
  AI_AND_AUTOMATION: "AI and Automation",
  INVENTORY_AND_SUPPLY: "Inventory and Supply",
  MANAGEMENT_AND_INTELLIGENCE: "Management and Intelligence",
};

export const AVAILABILITY_LABELS: Record<FeatureAvailability, string> = {
  LIVE: "Live in Platform",
  BETA: "Configurable / Beta",
  UPCOMING: "Upcoming / Custom Scope",
};

export const publicLeadSchema = z.object({
  contactPerson: z.string().trim().min(2, "Contact person name is required").max(120),
  businessName: z.string().trim().min(2, "Business name is required").max(160),
  email: z.string().trim().email("Please enter a valid work email").max(180),
  phone: z.string().trim().min(7, "Please enter a valid phone number").max(40),
  businessType: z.nativeEnum(BusinessType),
  outletsCount: z.coerce.number().int().min(1).max(500).default(1),
  interestedPlanSlug: z.string().trim().max(80).optional().nullable(),
  interestedPlanName: z.string().trim().max(120).optional().nullable(),
  interestedFeatures: z.array(z.string().trim().max(120)).max(20).optional().default([]),
  preferredContactMethod: z.nativeEnum(ContactMethod).default(ContactMethod.PHONE),
  message: z.string().trim().max(2000).optional().nullable(),
  source: z.nativeEnum(LeadSource).default(LeadSource.CONTACT),
  enquiryType: z.nativeEnum(EnquiryType).default(EnquiryType.GENERAL),
  contextSummary: z.string().trim().max(300).optional().nullable(),
  preferredTimeframe: z.string().trim().max(160).optional().nullable(),
});

export const leadUpdateSchema = z.object({
  status: z.nativeEnum(LeadStatus).optional(),
  assignedToId: z.string().trim().nullable().optional(),
  nextFollowUpAt: z.string().datetime().nullable().optional(),
  note: z.string().trim().min(1).max(2000).optional(),
  demoArrangementStatus: z.nativeEnum(DemoRequestStatus).optional(),
  demoArrangedForAt: z.string().datetime().nullable().optional(),
  demoMeetingDetails: z.string().trim().max(1000).nullable().optional(),
});

export const pricingPlanSchema = z.object({
  id: z.string().optional(),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(60)
    .regex(/^[a-z0-9-]+$/, "Slug must contain lowercase letters, numbers, and hyphens only"),
  name: z.string().trim().min(2).max(80),
  tagline: z.string().trim().min(4).max(280),
  monthlyPriceLabel: z.string().trim().min(2).max(80),
  setupFeeLabel: z.string().trim().min(2).max(120),
  targetAudience: z.string().trim().min(2).max(180),
  badge: z.string().trim().max(60).nullable().optional(),
  thirdPartyNote: z.string().trim().max(400).nullable().optional(),
  isFeatured: z.boolean().default(false),
  isActive: z.boolean().default(true),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
  features: z
    .array(
      z.object({
        label: z.string().trim().min(1).max(180),
        isIncluded: z.boolean().default(true),
      }),
    )
    .min(1),
});

export const featureUpsertSchema = z.object({
  id: z.string().optional(),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9-]+$/),
  name: z.string().trim().min(2).max(140),
  category: z.nativeEnum(FeatureCategory),
  description: z.string().trim().min(8).max(1000),
  businessBenefit: z.string().trim().min(8).max(600),
  availabilityStatus: z.nativeEnum(FeatureAvailability),
  imageUrl: z.string().trim().max(400).nullable().optional(),
  imageAlt: z.string().trim().max(240).nullable().optional(),
  moduleRef: z.string().trim().max(180).nullable().optional(),
  isHighlighted: z.boolean().default(false),
  isActive: z.boolean().default(true),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
});

export const addOnUpsertSchema = z.object({
  id: z.string().optional(),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9-]+$/),
  name: z.string().trim().min(2).max(120),
  description: z.string().trim().min(6).max(600),
  priceLabel: z.string().trim().min(2).max(120),
  billingFrequency: z.nativeEnum(AddOnFrequency),
  availabilityStatus: z.nativeEnum(FeatureAvailability),
  isActive: z.boolean().default(true),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
  planIds: z.array(z.string()).default([]),
});

export const optionalUrlOrEmpty = z
  .string()
  .trim()
  .max(400)
  .refine(
    (v) => v === "" || /^https?:\/\/.+/i.test(v) || v.startsWith("/"),
    "Must be a valid http(s) URL or local path",
  )
  .nullable()
  .optional();

export const optionalEmailOrEmpty = z
  .string()
  .trim()
  .max(180)
  .refine((v) => v === "" || z.string().email().safeParse(v).success, "Invalid email address")
  .nullable()
  .optional();

export const companySettingsSchema = z.object({
  companyName: z.string().trim().min(1).max(120),
  tagline: z.string().trim().min(2).max(240),
  logoUrl: optionalUrlOrEmpty,
  darkLogoUrl: optionalUrlOrEmpty,
  companyEmail: optionalEmailOrEmpty,
  salesEmail: optionalEmailOrEmpty,
  supportEmail: optionalEmailOrEmpty,
  phone: z.string().trim().max(40).nullable().optional(),
  whatsappNumber: z.string().trim().max(40).nullable().optional(),
  whatsappDefaultMessage: z.string().trim().max(300).nullable().optional(),
  address: z.string().trim().max(400).nullable().optional(),
  workingHours: z.string().trim().max(160).nullable().optional(),
  mapUrl: optionalUrlOrEmpty,
  timezone: z.string().trim().min(2).max(80).default("Asia/Kolkata"),
  canonicalBaseUrl: optionalUrlOrEmpty,
  liveDemoUrl: optionalUrlOrEmpty,
  guestStorefrontDemoUrl: optionalUrlOrEmpty,
  twitterUrl: optionalUrlOrEmpty,
  linkedinUrl: optionalUrlOrEmpty,
  instagramUrl: optionalUrlOrEmpty,
  youtubeUrl: optionalUrlOrEmpty,
  footerDescription: z.string().trim().max(500).nullable().optional(),
  copyrightText: z.string().trim().max(240).nullable().optional(),
});

export const faqUpsertSchema = z.object({
  id: z.string().optional(),
  question: z.string().trim().min(5).max(300),
  answer: z.string().trim().min(5).max(2000),
  category: z.string().trim().min(2).max(80).default("General"),
  isPublished: z.boolean().default(true),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
});

export const testimonialUpsertSchema = z.object({
  id: z.string().optional(),
  authorName: z.string().trim().min(2).max(120),
  authorRole: z.string().trim().max(120).nullable().optional(),
  businessName: z.string().trim().min(2).max(160),
  businessType: z.string().trim().max(80).nullable().optional(),
  quote: z.string().trim().min(10).max(1000),
  rating: z.coerce.number().int().min(1).max(5).default(5),
  isPublished: z.boolean().default(false),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
});

export const cmsSectionUpdateSchema = z.object({
  id: z.string().min(1),
  action: z.enum(["SAVE_DRAFT", "PUBLISH", "TOGGLE_VISIBILITY"]),
  eyebrow: z.string().trim().max(140).nullable().optional(),
  headline: z.string().trim().min(2).max(300).optional(),
  subheadline: z.string().trim().max(600).nullable().optional(),
  body: z.string().trim().max(2500).nullable().optional(),
  ctaPrimaryLabel: z.string().trim().max(80).nullable().optional(),
  ctaSecondaryLabel: z.string().trim().max(80).nullable().optional(),
  mediaUrl: optionalUrlOrEmpty,
  mediaAlt: z.string().trim().max(240).nullable().optional(),
  isVisible: z.boolean().optional(),
});

export const seoUpsertSchema = z.object({
  pageSlug: z.string().trim().min(1).max(80),
  title: z.string().trim().min(3).max(160),
  metaDescription: z.string().trim().min(10).max(320),
  ogTitle: z.string().trim().max(160).nullable().optional(),
  ogDescription: z.string().trim().max(320).nullable().optional(),
  ogImageUrl: optionalUrlOrEmpty,
  canonicalPath: z.string().trim().max(160).nullable().optional(),
  robotsIndex: z.boolean().default(true),
  robotsFollow: z.boolean().default(true),
});

export const adminUserUpsertSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(180),
  role: z.nativeEnum(AdminRole),
  isActive: z.boolean().default(true),
  password: z.string().min(8).max(128).optional(),
});

export const mediaMetaSchema = z.object({
  id: z.string().optional(),
  title: z.string().trim().min(2).max(140),
  altText: z.string().trim().min(2).max(240),
  category: z.nativeEnum(MediaCategory).default(MediaCategory.OTHER),
});

export function cleanOptionalText(val: string | null | undefined): string | null {
  const trimmed = val?.trim();
  return trimmed ? trimmed : null;
}

export async function parseJsonBody(
  req: Request,
): Promise<{ ok: true; data: unknown } | { ok: false; error: string }> {
  try {
    const data = await req.json();
    return { ok: true, data };
  } catch {
    return { ok: false, error: "Invalid JSON request body." };
  }
}

export function formatWhatsAppHref(rawNumber: string | null | undefined, message?: string | null): string | null {
  if (!rawNumber) return null;
  const digits = rawNumber.replace(/[^0-9]/g, "");
  if (digits.length < 7) return null;
  const text = message ? `?text=${encodeURIComponent(message)}` : "";
  return `https://wa.me/${digits}${text}`;
}
