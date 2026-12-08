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
  Prisma,
  PrismaClient,
  PublishStatus,
} from "@prisma/client";
import bcrypt from "bcryptjs";

try {
  process.loadEnvFile?.(".env");
} catch {
  // Environment variables already provided by runtime/CI
}

const rawSeedDbUrl =
  process.env.DATABASE_URL ||
  process.env.POSTGRES_PRISMA_URL ||
  process.env.POSTGRES_URL;
if (rawSeedDbUrl) {
  try {
    const parsed = new URL(rawSeedDbUrl);
    if (parsed.hostname.includes("-pooler") && !parsed.searchParams.has("pgbouncer")) {
      parsed.searchParams.set("pgbouncer", "true");
    }
    process.env.DATABASE_URL = parsed.toString();
  } catch {
    process.env.DATABASE_URL = rawSeedDbUrl;
  }
}

const prisma = new PrismaClient();

export async function runCompanySeed(options?: { catalogOnly?: boolean }) {
  const catalogOnly = Boolean(options?.catalogOnly || process.argv.includes("--catalog-only"));
  const adminEmail = process.env.ADMIN_SEED_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.ADMIN_SEED_PASSWORD?.trim();

  let superAdmin: { id: string; email: string } | null = null;
  let salesAdminId: string | null = null;

  if (!catalogOnly) {
    if (!adminEmail || !adminPassword) {
      throw new Error(
        "ADMIN_SEED_EMAIL and ADMIN_SEED_PASSWORD must be configured in your environment before seeding.",
      );
    }
    if (adminPassword.length < 8) {
      throw new Error(
        "ADMIN_SEED_PASSWORD must be at least 8 characters long for production security.",
      );
    }
    if (adminPassword.length < 12) {
      console.warn(
        "Security notice: ADMIN_SEED_PASSWORD is under 12 characters; upgrading to 12+ characters is recommended.",
      );
    }

    const passwordHash = await bcrypt.hash(adminPassword, 12);

    // 1. Seed Admin Users strictly from environment variables (no hardcoded passwords)
    superAdmin = await prisma.adminUser.upsert({
      where: { email: adminEmail },
      update: {},
      create: {
        email: adminEmail,
        name: "RMS Platform Director",
        passwordHash,
        role: AdminRole.SUPER_ADMIN,
        isActive: true,
      },
      select: { id: true, email: true },
    });

    const salesEmail = process.env.SALES_ADMIN_SEED_EMAIL?.trim().toLowerCase();
    const salesPassword = process.env.SALES_ADMIN_SEED_PASSWORD?.trim();

    if (salesEmail && salesPassword) {
      if (salesPassword.length < 8) {
        throw new Error("SALES_ADMIN_SEED_PASSWORD must be at least 8 characters long.");
      }
      const salesHash = await bcrypt.hash(salesPassword, 12);
      const salesAdmin = await prisma.adminUser.upsert({
        where: { email: salesEmail },
        update: {},
        create: {
          email: salesEmail,
          name: "RMS Solutions Advisor",
          passwordHash: salesHash,
          role: AdminRole.ADMIN,
          isActive: true,
        },
      });
      salesAdminId = salesAdmin.id;
    }
  } else {
    superAdmin = await prisma.adminUser.findFirst({
      where: { isActive: true },
      orderBy: { createdAt: "asc" },
      select: { id: true, email: true },
    });
  }

  // 2. Seed Company Settings (Strict rule: NO invented emails, phones, addresses, or social URLs)
  await prisma.companySettings.upsert({
    where: { id: "company_default" },
    update: {},
    create: {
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
      whatsappDefaultMessage:
        "Hello RMS team, we would like to discuss deploying RMS for our food business.",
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
      copyrightText: "© 2026 RMS — Restaurant Management System. Direct enterprise & hospitality sales.",
    },
  });

  // 3. Seed Pricing Plans (Strictly direct-sales: button always "Contact RMS")
  const plansData = [
    {
      slug: "starter",
      name: "Starter",
      tagline: "Everything you need to bring your daily operations together.",
      monthlyPriceLabel: "₹2,999/month",
      setupFeeLabel: "₹4,999 one-time setup",
      targetAudience: "Small food trucks and cafés",
      badge: null,
      ctaLabel: "Contact RMS",
      thirdPartyNote:
        "Includes one outlet. Payment gateway settlement and hardware devices are configured separately with the RMS team.",
      isFeatured: false,
      sortOrder: 1,
      features: [
        "POS and billing",
        "Order management",
        "QR menu and ordering",
        "Kitchen KOT/KDS",
        "Basic inventory",
        "Sales reporting",
        "Basic customer management",
        "One outlet",
      ],
    },
    {
      slug: "pro",
      name: "Pro",
      tagline: "Connect your operations and automate more of the customer journey.",
      monthlyPriceLabel: "₹7,999/month",
      setupFeeLabel: "₹12,000 one-time setup",
      targetAudience: "Growing and established restaurants",
      badge: "Most Requested",
      ctaLabel: "Contact RMS",
      thirdPartyNote:
        "WhatsApp Cloud API, telephony, SMS, and payment gateway provider charges apply transparently based on configured usage.",
      isFeatured: true,
      sortOrder: 2,
      features: [
        "Everything in Starter",
        "WhatsApp ordering and automation",
        "AI voice receptionist, subject to configured usage",
        "Recipe-linked inventory",
        "Supplier and purchase management",
        "Advanced analytics",
        "Customer engagement",
        "Loyalty workflows",
        "Waiter application",
        "Automated customer follow-ups",
      ],
    },
    {
      slug: "custom",
      name: "Custom",
      tagline: "An operating system tailored to the way your business works.",
      monthlyPriceLabel: "₹14,999–₹30,000+/month",
      setupFeeLabel: "₹20,000–₹30,000+, depending on scope",
      targetAudience: "Premium restaurants, established brands and restaurant chains",
      badge: "Enterprise & Chains",
      ctaLabel: "Contact RMS",
      thirdPartyNote:
        "Dedicated infrastructure sizing, multi-outlet rollout, custom integrations, and external provider usage are scoped directly with RMS.",
      isFeatured: false,
      sortOrder: 3,
      features: [
        "Everything in Pro",
        "Separate infrastructure",
        "Multi-outlet management",
        "Custom workflows",
        "Custom integrations",
        "Advanced business reporting",
        "Dedicated onboarding",
        "Priority support",
        "Custom branding and configurations",
      ],
    },
  ];

  const planBySlug = new Map<string, string>();
  for (const p of plansData) {
    const existing = await prisma.pricingPlan.findUnique({ where: { slug: p.slug } });
    if (!existing) {
      const created = await prisma.pricingPlan.create({
        data: {
          slug: p.slug,
          name: p.name,
          tagline: p.tagline,
          monthlyPriceLabel: p.monthlyPriceLabel,
          setupFeeLabel: p.setupFeeLabel,
          targetAudience: p.targetAudience,
          badge: p.badge,
          ctaLabel: "Contact RMS",
          thirdPartyNote: p.thirdPartyNote,
          isFeatured: p.isFeatured,
          isActive: true,
          sortOrder: p.sortOrder,
          features: {
            create: p.features.map((label, idx) => ({
              label,
              isIncluded: true,
              sortOrder: idx + 1,
            })),
          },
        },
      });
      planBySlug.set(p.slug, created.id);
    } else {
      planBySlug.set(p.slug, existing.id);
    }
  }

  // 4. Seed Add-Ons (Honest availability flags)
  const addOnsData = [
    {
      slug: "additional-outlet",
      name: "Additional Outlet",
      description:
        "Provision an additional branch with isolated floor plan, KDS stations, POS registers, and centralized multi-outlet rollup.",
      priceLabel: "Scoped per outlet",
      billingFrequency: AddOnFrequency.MONTHLY,
      availabilityStatus: FeatureAvailability.LIVE,
      plans: ["pro", "custom"],
      sortOrder: 1,
    },
    {
      slug: "custom-integrations",
      name: "Custom Integrations",
      description:
        "Connect delivery aggregators, external ERPs, accounting suites, or payment gateway webhooks directly into RMS.",
      priceLabel: "Scoped by integration",
      billingFrequency: AddOnFrequency.CUSTOM_SCOPE,
      availabilityStatus: FeatureAvailability.LIVE,
      plans: ["pro", "custom"],
      sortOrder: 2,
    },
    {
      slug: "custom-reporting",
      name: "Custom Reporting",
      description:
        "Tailored executive digests, multi-branch tax reconciliation views, and scheduled operational exports.",
      priceLabel: "Scoped by reporting need",
      billingFrequency: AddOnFrequency.CUSTOM_SCOPE,
      availabilityStatus: FeatureAvailability.LIVE,
      plans: ["pro", "custom"],
      sortOrder: 3,
    },
    {
      slug: "additional-ai-voice-usage",
      name: "Additional AI Voice Usage",
      description:
        "Extended AI voice receptionist call concurrency and telephony minutes via Twilio/Vapi/LiveKit integration (roadmap / custom integration).",
      priceLabel: "Usage-based + provider tariff",
      billingFrequency: AddOnFrequency.USAGE_BASED,
      availabilityStatus: FeatureAvailability.UPCOMING,
      plans: ["pro", "custom"],
      sortOrder: 4,
    },
    {
      slug: "additional-whatsapp-usage",
      name: "Additional WhatsApp Usage",
      description:
        "High-volume Meta WhatsApp Business Cloud API utility and marketing conversation quotas beyond initial setup.",
      priceLabel: "Usage-based (Meta tariff)",
      billingFrequency: AddOnFrequency.USAGE_BASED,
      availabilityStatus: FeatureAvailability.LIVE,
      plans: ["pro", "custom"],
      sortOrder: 5,
    },
    {
      slug: "custom-onboarding",
      name: "Custom Onboarding",
      description:
        "Hands-on menu digitization, recipe BOM mapping, staff training, and floor plan commissioning led by the RMS team.",
      priceLabel: "Included in scope / one-time",
      billingFrequency: AddOnFrequency.ONE_TIME,
      availabilityStatus: FeatureAvailability.LIVE,
      plans: ["starter", "pro", "custom"],
      sortOrder: 6,
    },
    {
      slug: "hardware-installation",
      name: "Hardware Installation",
      description:
        "Guidance and LAN ESC/POS thermal relay configuration for kitchen KOT printers, billing printers, and KDS tablets.",
      priceLabel: "Scoped by hardware",
      billingFrequency: AddOnFrequency.ONE_TIME,
      availabilityStatus: FeatureAvailability.BETA,
      plans: ["starter", "pro", "custom"],
      sortOrder: 7,
    },
    {
      slug: "custom-development",
      name: "Custom Development",
      description:
        "Bespoke workflow rules, brand-specific ordering journeys, and isolated single-tenant infrastructure enhancements.",
      priceLabel: "Custom engineering quote",
      billingFrequency: AddOnFrequency.CUSTOM_SCOPE,
      availabilityStatus: FeatureAvailability.LIVE,
      plans: ["custom"],
      sortOrder: 8,
    },
  ];

  for (const a of addOnsData) {
    const existing = await prisma.addOn.findUnique({ where: { slug: a.slug } });
    if (!existing) {
      const created = await prisma.addOn.create({
        data: {
          slug: a.slug,
          name: a.name,
          description: a.description,
          priceLabel: a.priceLabel,
          billingFrequency: a.billingFrequency,
          availabilityStatus: a.availabilityStatus,
          isActive: true,
          sortOrder: a.sortOrder,
        },
      });
      for (const planSlug of a.plans) {
        const planId = planBySlug.get(planSlug);
        if (planId) {
          await prisma.addOnPlan.create({
            data: { addOnId: created.id, planId },
          });
        }
      }
    }
  }

  // 5. Seed Features (Verified truthfully against RMS implementation)
  const featuresData: Array<{
    slug: string;
    name: string;
    category: FeatureCategory;
    description: string;
    businessBenefit: string;
    availabilityStatus: FeatureAvailability;
    imageUrl: string;
    imageAlt: string;
    moduleRef: string;
    isHighlighted: boolean;
    sortOrder: number;
  }> = [
    // Customer Experience
    {
      slug: "qr-menu-and-ordering",
      name: "HMAC-Signed QR Menu & Ordering",
      category: FeatureCategory.CUSTOMER_EXPERIENCE,
      description:
        "Zero-app table-verified QR storefront with category filters, modifiers, optional staff approval gates, and live item-level tracking.",
      businessBenefit:
        "Eliminates menu wait times, prevents spoofed table orders with cryptographic HMAC signatures, and routes verified tickets straight to the kitchen.",
      availabilityStatus: FeatureAvailability.LIVE,
      imageUrl: "/screenshots/qr-ordering-mobile.png",
      imageAlt: "RMS Mobile QR ordering storefront interface",
      moduleRef: "/order/[tenantSlug] · /qr",
      isHighlighted: true,
      sortOrder: 1,
    },
    {
      slug: "customer-ordering-website",
      name: "Direct Customer Ordering Website",
      category: FeatureCategory.CUSTOMER_EXPERIENCE,
      description:
        "Branded web storefront supporting dine-in, pickup, and delivery channels with live status lookup by order number.",
      businessBenefit:
        "Gives your brand a commission-free direct channel synced to the same kitchen and inventory ledger as in-house orders.",
      availabilityStatus: FeatureAvailability.LIVE,
      imageUrl: "/screenshots/guest-storefront-desktop.png",
      imageAlt: "RMS Direct Customer Ordering Web Storefront",
      moduleRef: "/order/[tenantSlug]",
      isHighlighted: false,
      sortOrder: 2,
    },
    {
      slug: "whatsapp-ordering-and-enquiries",
      name: "WhatsApp Ordering & Reservation Enquiries",
      category: FeatureCategory.CUSTOMER_EXPERIENCE,
      description:
        "Natural-language WhatsApp assistant that checks table availability, locks in best-fit tables, joins guests to priority waitlists, and handles conversational ordering workflows.",
      businessBenefit:
        "Captures late-night and rush-hour bookings without missed calls while keeping hosts in full control of overrides.",
      availabilityStatus: FeatureAvailability.BETA,
      imageUrl: "/screenshots/reservations-whatsapp.png",
      imageAlt: "RMS Reservations and WhatsApp concierge console",
      moduleRef: "/reservations · /api/webhooks/whatsapp",
      isHighlighted: true,
      sortOrder: 3,
    },
    {
      slug: "customer-profiles-and-retention",
      name: "Customer Profiles & Segmentation",
      category: FeatureCategory.CUSTOMER_EXPERIENCE,
      description:
        "Unified guest CRM tracking visit counts, order counts, lifetime spend, favorite dishes, and automated segments (New, Regular, VIP, Lunch Crowd, Lapsed).",
      businessBenefit:
        "Turns every order and reservation into actionable repeat-visit intelligence without manual spreadsheets.",
      availabilityStatus: FeatureAvailability.LIVE,
      imageUrl: "/screenshots/promos-retention.png",
      imageAlt: "RMS Promos and Regulars retention module",
      moduleRef: "/promos",
      isHighlighted: true,
      sortOrder: 4,
    },
    {
      slug: "feedback-and-review-routing",
      name: "Post-Dining Feedback & Review Routing",
      category: FeatureCategory.CUSTOMER_EXPERIENCE,
      description:
        "Automated morning-after WhatsApp check-ins routing 4–5 star ratings to Google Reviews while escalating 1–3 star feedback privately to the owner with recovery vouchers.",
      businessBenefit:
        "Protects public brand reputation and turns dissatisfied guests into recovered regulars.",
      availabilityStatus: FeatureAvailability.LIVE,
      imageUrl: "/screenshots/reviews-feedback.png",
      imageAlt: "RMS Reviews and private owner recovery queue",
      moduleRef: "/reviews",
      isHighlighted: false,
      sortOrder: 5,
    },
    {
      slug: "loyalty-cards-and-birthday-offers",
      name: "Digital Loyalty Cards & Birthday Workflows",
      category: FeatureCategory.CUSTOMER_EXPERIENCE,
      description:
        "Visit-based digital reward cards and automated birthday offers extending the core RMS guest profile and recovery voucher engine.",
      businessBenefit:
        "Drives predictable repeat visits with tailored milestone incentives.",
      availabilityStatus: FeatureAvailability.UPCOMING,
      imageUrl: "/screenshots/promos-retention.png",
      imageAlt: "RMS Customer retention and upcoming loyalty engine",
      moduleRef: "Roadmap · Built on Customer & Promo models",
      isHighlighted: false,
      sortOrder: 6,
    },
    {
      slug: "advance-preorder-enquiries",
      name: "Advance Preorder Enquiries",
      category: FeatureCategory.CUSTOMER_EXPERIENCE,
      description:
        "Structured advance dish preorder capture linked with reservation enquiries and host confirmation queues.",
      businessBenefit:
        "Helps kitchens prep high-ticket group reservations ahead of peak service.",
      availabilityStatus: FeatureAvailability.UPCOMING,
      imageUrl: "/screenshots/reservations-whatsapp.png",
      imageAlt: "RMS Reservation and preorder workflow foundation",
      moduleRef: "Roadmap · Voice & WhatsApp Preorder",
      isHighlighted: false,
      sortOrder: 7,
    },

    // Restaurant Operations
    {
      slug: "unified-order-management",
      name: "Unified Order Management",
      category: FeatureCategory.RESTAURANT_OPERATIONS,
      description:
        "Single operational queue uniting dine-in waiter orders, signed table QR orders, direct web pickup/delivery, and webhook-ingested aggregator channels.",
      businessBenefit:
        "Eliminates tablet sprawl at the counter and tracks every status transition in an immutable audit history.",
      availabilityStatus: FeatureAvailability.LIVE,
      imageUrl: "/screenshots/unified-orders.png",
      imageAlt: "RMS Unified Order Management screen",
      moduleRef: "/orders · /api/webhooks/orders/[provider]",
      isHighlighted: true,
      sortOrder: 8,
    },
    {
      slug: "waiter-mobile-pwa",
      name: "Waiter Mobile Application (PWA)",
      category: FeatureCategory.RESTAURANT_OPERATIONS,
      description:
        "Installable smartphone POS featuring live floor grid, table-linked digital ordering, item split/transfer/merge/void flows, ready alerts, and offline draft queuing.",
      businessBenefit:
        "Cuts order-taking errors during Friday rushes and keeps floor service moving even on flaky dining-room Wi-Fi.",
      availabilityStatus: FeatureAvailability.LIVE,
      imageUrl: "/screenshots/waiter-pos-mobile.png",
      imageAlt: "RMS Waiter Mobile PWA floor and POS screen",
      moduleRef: "/waiter · /sw.js",
      isHighlighted: true,
      sortOrder: 9,
    },
    {
      slug: "kitchen-display-and-digital-kot",
      name: "Station-Routed KDS & Digital KOT",
      category: FeatureCategory.RESTAURANT_OPERATIONS,
      description:
        "Automatically splits every order across Main Kitchen, Beverage, Dessert, Grill, and Bakery stations with rush/VIP priorities, delay timers, and thermal KOT printing.",
      businessBenefit:
        "Removes handwritten paper confusion and coordinates multi-course plating cleanly across stations.",
      availabilityStatus: FeatureAvailability.LIVE,
      imageUrl: "/screenshots/kds-kitchen.png",
      imageAlt: "RMS Kitchen Display System and Digital KOT screen",
      moduleRef: "/kds",
      isHighlighted: true,
      sortOrder: 10,
    },
    {
      slug: "pos-billing-and-cash-reconciliation",
      name: "POS Billing, Tax & Cash Drawer Z-Reports",
      category: FeatureCategory.RESTAURANT_OPERATIONS,
      description:
        "GST/CGST/SGST/VAT & service charge computation, split and partial Cash/UPI/Card settlement, permission-gated refunds, thermal receipts, and Z-report drawer closing.",
      businessBenefit:
        "Closes every shift with accurate tax breakdowns and cash variance accountability. (Live payment gateways require provider setup.)",
      availabilityStatus: FeatureAvailability.LIVE,
      imageUrl: "/screenshots/billing-pos.png",
      imageAlt: "RMS POS Billing and Cash Reconciliation screen",
      moduleRef: "/billing",
      isHighlighted: true,
      sortOrder: 11,
    },
    {
      slug: "host-and-table-management",
      name: "Host Reception & Live Floor Management",
      category: FeatureCategory.RESTAURANT_OPERATIONS,
      description:
        "Interactive floor plan builder, walk-in seating with automatic waitlist fallback, live turnover clocks, and 1-click table release.",
      businessBenefit:
        "Maximizes table turns while giving hosts instant clarity across indoor, patio, and window zones.",
      availabilityStatus: FeatureAvailability.LIVE,
      imageUrl: "/screenshots/host-reception.png",
      imageAlt: "RMS Host and Floor Management workspace",
      moduleRef: "/host · /settings/floor-plan",
      isHighlighted: false,
      sortOrder: 12,
    },

    // AI & Automation
    {
      slug: "ai-voice-receptionist",
      name: "AI Voice Receptionist",
      category: FeatureCategory.AI_AND_AUTOMATION,
      description:
        "24/7 inbound voice agent architecture connecting Twilio, Vapi, or LiveKit telephony to RMS reservation availability, guest capture, and advance preorder requests for staff confirmation.",
      businessBenefit:
        "Ensures no table enquiry or group preorder call goes unanswered during peak kitchen and floor hours. Deployed via custom telephony configuration.",
      availabilityStatus: FeatureAvailability.UPCOMING,
      imageUrl: "/screenshots/ai-whatsapp-settings.png",
      imageAlt: "RMS AI and Automation configuration console",
      moduleRef: "Planned Voice Integration · Twilio / Vapi / LiveKit",
      isHighlighted: true,
      sortOrder: 13,
    },
    {
      slug: "whatsapp-automation-engine",
      name: "WhatsApp Cloud & Sandbox Automation",
      category: FeatureCategory.AI_AND_AUTOMATION,
      description:
        "Automated booking confirmation, no-show release & waitlist backfill cascade, per-thread autopilot toggles, and Meta Graph Cloud API webhook support.",
      businessBenefit:
        "Recovers lost covers automatically and lets staff step into any guest conversation on demand.",
      availabilityStatus: FeatureAvailability.LIVE,
      imageUrl: "/screenshots/ai-whatsapp-settings.png",
      imageAlt: "RMS AI and WhatsApp settings panel",
      moduleRef: "/settings/ai-whatsapp",
      isHighlighted: true,
      sortOrder: 14,
    },
    {
      slug: "ai-morning-brief-and-dip-promos",
      name: "AI Morning Brief & Demand-Dip Win-Back",
      category: FeatureCategory.AI_AND_AUTOMATION,
      description:
        "Daily 7:00 AM executive digest, operational Needs-You approval queue, and automated slow-day cover dip detection drafting targeted Regulars promos.",
      businessBenefit:
        "Turns quiet mid-week lunches into planned revenue without manual campaign work.",
      availabilityStatus: FeatureAvailability.LIVE,
      imageUrl: "/screenshots/owner-dashboard.png",
      imageAlt: "RMS Owner Morning Brief dashboard",
      moduleRef: "/ · /promos",
      isHighlighted: false,
      sortOrder: 15,
    },

    // Inventory & Supply
    {
      slug: "recipe-bom-and-supplier-pos",
      name: "Recipe-Linked BOM Inventory & Draft POs",
      category: FeatureCategory.INVENTORY_AND_SUPPLY,
      description:
        "Links menu items to exact ingredient quantities (Bill of Materials), automatically deducts stock as orders fire, monitors par thresholds, and drafts supplier Purchase Orders.",
      businessBenefit:
        "Catches food-cost leakage early and stops critical ingredients from running out mid-service.",
      availabilityStatus: FeatureAvailability.LIVE,
      imageUrl: "/screenshots/inventory-bom.png",
      imageAlt: "RMS Recipe BOM Inventory and Purchase Orders screen",
      moduleRef: "/inventory · /settings/menu",
      isHighlighted: true,
      sortOrder: 16,
    },

    // Management & Intelligence
    {
      slug: "owner-command-center",
      name: "Owner Command Center",
      category: FeatureCategory.MANAGEMENT_AND_INTELLIGENCE,
      description:
        "Executive workspace combining Morning Brief KPIs, channel revenue splits, module health strip, and pending approvals across POs, promos, refunds, and reviews.",
      businessBenefit:
        "Gives owners total operational clarity in under two minutes each morning from anywhere.",
      availabilityStatus: FeatureAvailability.LIVE,
      imageUrl: "/screenshots/owner-dashboard.png",
      imageAlt: "RMS Owner Command Center dashboard",
      moduleRef: "/ · /dashboard",
      isHighlighted: true,
      sortOrder: 17,
    },
    {
      slug: "manager-desk-and-workforce",
      name: "Manager Desk, Rosters & Access Control",
      category: FeatureCategory.MANAGEMENT_AND_INTELLIGENCE,
      description:
        "Permission-scoped management hub covering live service monitoring, staff shift rosters, automated sick-call cover requests, Employee ID login, attendance, and device revocation.",
      businessBenefit:
        "Enforces strict role accountability and prevents unauthorized discounts or refunds.",
      availabilityStatus: FeatureAvailability.LIVE,
      imageUrl: "/screenshots/manager-desk.png",
      imageAlt: "RMS Manager Operations Desk",
      moduleRef: "/manager · /roster · /employees",
      isHighlighted: true,
      sortOrder: 18,
    },
    {
      slug: "multi-outlet-operator-console",
      name: "Multi-Outlet & Tenant Isolation Console",
      category: FeatureCategory.MANAGEMENT_AND_INTELLIGENCE,
      description:
        "Strict tenant-isolated architecture with branch switching, cross-outlet analytics, and platform lifecycle controls for hospitality groups.",
      businessBenefit:
        "Scales seamlessly from a single flagship dining room to multi-branch brands on dedicated infrastructure.",
      availabilityStatus: FeatureAvailability.LIVE,
      imageUrl: "/screenshots/super-admin.png",
      imageAlt: "RMS Multi-Outlet Operator Console",
      moduleRef: "/super-admin",
      isHighlighted: true,
      sortOrder: 19,
    },
  ];

  for (const f of featuresData) {
    await prisma.feature.upsert({
      where: { slug: f.slug },
      update: {},
      create: {
        slug: f.slug,
        name: f.name,
        category: f.category,
        description: f.description,
        businessBenefit: f.businessBenefit,
        availabilityStatus: f.availabilityStatus,
        imageUrl: f.imageUrl,
        imageAlt: f.imageAlt,
        moduleRef: f.moduleRef,
        isHighlighted: f.isHighlighted,
        isActive: true,
        sortOrder: f.sortOrder,
      },
    });
  }

  // 6. Seed Media Library Assets (Real product screenshots + branding + verified photography)
  const mediaData: Array<{
    title: string;
    fileName: string;
    url: string;
    mimeType: string;
    altText: string;
    category: MediaCategory;
  }> = [
    {
      title: "Owner Command Center Screenshot",
      fileName: "owner-dashboard.png",
      url: "/screenshots/owner-dashboard.png",
      mimeType: "image/png",
      altText: "RMS Owner Command Center and Morning Brief dashboard",
      category: MediaCategory.SCREENSHOT,
    },
    {
      title: "Manager Desk Screenshot",
      fileName: "manager-desk.png",
      url: "/screenshots/manager-desk.png",
      mimeType: "image/png",
      altText: "RMS Manager Operations Desk",
      category: MediaCategory.SCREENSHOT,
    },
    {
      title: "Waiter Mobile PWA Screenshot",
      fileName: "waiter-pos-mobile.png",
      url: "/screenshots/waiter-pos-mobile.png",
      mimeType: "image/png",
      altText: "RMS Waiter Mobile PWA floor and POS ordering interface",
      category: MediaCategory.SCREENSHOT,
    },
    {
      title: "Kitchen Display System Screenshot",
      fileName: "kds-kitchen.png",
      url: "/screenshots/kds-kitchen.png",
      mimeType: "image/png",
      altText: "RMS Station-Routed Kitchen Display System and KOT queue",
      category: MediaCategory.SCREENSHOT,
    },
    {
      title: "POS Billing & Reconciliation Screenshot",
      fileName: "billing-pos.png",
      url: "/screenshots/billing-pos.png",
      mimeType: "image/png",
      altText: "RMS POS Billing, tax breakdown, and Cash Drawer reconciliation",
      category: MediaCategory.SCREENSHOT,
    },
    {
      title: "Guest Mobile QR Storefront Screenshot",
      fileName: "qr-ordering-mobile.png",
      url: "/screenshots/qr-ordering-mobile.png",
      mimeType: "image/png",
      altText: "RMS Guest Mobile QR Ordering storefront",
      category: MediaCategory.SCREENSHOT,
    },
    {
      title: "Guest Desktop Storefront Screenshot",
      fileName: "guest-storefront-desktop.png",
      url: "/screenshots/guest-storefront-desktop.png",
      mimeType: "image/png",
      altText: "RMS Direct Customer Ordering Web Storefront",
      category: MediaCategory.SCREENSHOT,
    },
    {
      title: "Recipe BOM Inventory Screenshot",
      fileName: "inventory-bom.png",
      url: "/screenshots/inventory-bom.png",
      mimeType: "image/png",
      altText: "RMS Recipe BOM Inventory and supplier purchase orders",
      category: MediaCategory.SCREENSHOT,
    },
    {
      title: "Reservations & WhatsApp AI Screenshot",
      fileName: "reservations-whatsapp.png",
      url: "/screenshots/reservations-whatsapp.png",
      mimeType: "image/png",
      altText: "RMS Reservations floor grid and WhatsApp AI concierge",
      category: MediaCategory.SCREENSHOT,
    },
    {
      title: "Host Reception Desk Screenshot",
      fileName: "host-reception.png",
      url: "/screenshots/host-reception.png",
      mimeType: "image/png",
      altText: "RMS Host & Reception desk",
      category: MediaCategory.SCREENSHOT,
    },
    {
      title: "Reviews & Private Recovery Screenshot",
      fileName: "reviews-feedback.png",
      url: "/screenshots/reviews-feedback.png",
      mimeType: "image/png",
      altText: "RMS Post-dining review routing and recovery workspace",
      category: MediaCategory.SCREENSHOT,
    },
    {
      title: "Promos & Customer Segments Screenshot",
      fileName: "promos-retention.png",
      url: "/screenshots/promos-retention.png",
      mimeType: "image/png",
      altText: "RMS Customer profiles and win-back promo builder",
      category: MediaCategory.SCREENSHOT,
    },
    {
      title: "Table QR Sticker Manager Screenshot",
      fileName: "qr-table-codes.png",
      url: "/screenshots/qr-table-codes.png",
      mimeType: "image/png",
      altText: "RMS HMAC-signed table QR generator",
      category: MediaCategory.SCREENSHOT,
    },
    {
      title: "Unified Orders Queue Screenshot",
      fileName: "unified-orders.png",
      url: "/screenshots/unified-orders.png",
      mimeType: "image/png",
      altText: "RMS Multi-channel unified order ledger",
      category: MediaCategory.SCREENSHOT,
    },
    {
      title: "AI & WhatsApp Configuration Screenshot",
      fileName: "ai-whatsapp-settings.png",
      url: "/screenshots/ai-whatsapp-settings.png",
      mimeType: "image/png",
      altText: "RMS AI Autopilot and WhatsApp Cloud API settings",
      category: MediaCategory.SCREENSHOT,
    },
    {
      title: "Multi-Outlet Operator Console Screenshot",
      fileName: "super-admin.png",
      url: "/screenshots/super-admin.png",
      mimeType: "image/png",
      altText: "RMS SaaS Operator Console for multi-outlet brands",
      category: MediaCategory.SCREENSHOT,
    },
    {
      title: "Contemporary Evening Dining Room",
      fileName: "interior-dining.png",
      url: "/images/interior-dining.png",
      mimeType: "image/png",
      altText: "Contemporary restaurant dining room illuminated by warm amber pendants",
      category: MediaCategory.PHOTOGRAPHY,
    },
    {
      title: "RMS Brand Mark",
      fileName: "rms-logo.png",
      url: "/branding/rms-logo.png",
      mimeType: "image/png",
      altText: "RMS Restaurant Management System mark",
      category: MediaCategory.BRANDING,
    },
  ];

  for (const m of mediaData) {
    await prisma.mediaAsset.upsert({
      where: { url: m.url },
      update: {},
      create: {
        title: m.title,
        fileName: m.fileName,
        url: m.url,
        mimeType: m.mimeType,
        altText: m.altText,
        category: m.category,
        storageProvider: "SYSTEM",
        resourceType: "image",
        isSystem: true,
        uploadedById: superAdmin?.id ?? null,
      },
    });
  }

  // 7. Seed CMS Pages & Sections (Supports Draft, Preview, and Publish)
  const cmsPages = [
    {
      slug: "home",
      title: "Homepage",
      sections: [
        {
          sectionKey: "hero",
          title: "Hero Statement",
          eyebrow: "RMS · Hospitality Operating Intelligence",
          headline: "THE INTELLIGENCE BEHIND EVERY GREAT SERVICE.",
          subheadline:
            "One intelligent platform connecting every part of your food business — from the first customer interaction to the final business insight.",
          body: "Built for restaurants, cafés, food trucks, and established hospitality groups who expect every floor interaction, kitchen ticket, stock deduction, and guest return to operate as one coherent intelligence.",
          ctaPrimaryLabel: "Explore RMS",
          ctaSecondaryLabel: "Talk to RMS",
          mediaUrl: "/images/interior-dining.png",
          mediaAlt: "Warm evening restaurant service floor",
          sortOrder: 1,
        },
        {
          sectionKey: "reality",
          title: "Operational Reality",
          eyebrow: "01 · The Service Reality",
          headline: "EVERY SERVICE IS A HUNDRED MOVING PARTS.",
          subheadline:
            "Customer enquiries, reservations, walk-ins, kitchen tickets, billing, inventory, staff rosters, and guest follow-ups shouldn't live inside disconnected tools.",
          body: "When order channels, kitchen slips, stock registers, and guest communication fall out of sync, peak service turns reactive. RMS unifies the entire service loop into one calm, predictable operational ledger.",
          ctaPrimaryLabel: "See How RMS Connects",
          ctaSecondaryLabel: null,
          mediaUrl: "/images/interior-dining.png",
          mediaAlt: "Busy dining floor evening atmosphere",
          sortOrder: 2,
        },
        {
          sectionKey: "transformation",
          title: "Connected Intelligence Flow",
          eyebrow: "02 · The RMS Transformation",
          headline: "ONE CONNECTED INTELLIGENCE.",
          subheadline:
            "From the instant a guest scans a QR code or messages your venue to real-time kitchen station routing, GST settlement, BOM stock deduction, and executive morning insights.",
          body: null,
          ctaPrimaryLabel: "Experience the Platform",
          ctaSecondaryLabel: null,
          mediaUrl: "/screenshots/owner-dashboard.png",
          mediaAlt: "RMS Owner Command Center telemetry",
          sortOrder: 3,
        },
        {
          sectionKey: "ai-hospitality",
          title: "AI-Powered Hospitality",
          eyebrow: "04 · AI & Automation",
          headline: "NOT JUST SOFTWARE. A MORE INTELLIGENT WAY TO OPERATE.",
          subheadline:
            "Automated WhatsApp booking & review workflows live today — paired with configurable AI voice receptionist architecture for upcoming telephony integrations.",
          body: null,
          ctaPrimaryLabel: "Talk to RMS",
          ctaSecondaryLabel: "Explore All Features",
          mediaUrl: "/screenshots/reservations-whatsapp.png",
          mediaAlt: "RMS WhatsApp AI Concierge and Reservation Desk",
          sortOrder: 4,
        },
        {
          sectionKey: "retention",
          title: "Customer Experience & Retention",
          eyebrow: "06 · Beyond The Bill",
          headline: "THE EXPERIENCE DOESN'T END WHEN THE ORDER IS SERVED.",
          subheadline:
            "Track repeat visits, protect public ratings with private 1–3 star recovery, re-engage regulars on quiet days, and grow guest loyalty.",
          body: null,
          ctaPrimaryLabel: "Discuss Customer Retention",
          ctaSecondaryLabel: null,
          mediaUrl: "/screenshots/reviews-feedback.png",
          mediaAlt: "RMS Reviews and Guest Recovery",
          sortOrder: 5,
        },
        {
          sectionKey: "final-cta",
          title: "Final Conversion Callout",
          eyebrow: "Direct Consultation",
          headline: "MAKE EVERY PART OF YOUR RESTAURANT WORK TOGETHER.",
          subheadline: "Discover a more intelligent way to run your food business.",
          body: "Every RMS deployment is guided personally by our team — from requirement discovery and live walkthroughs to custom onboarding and rollout.",
          ctaPrimaryLabel: "Talk to RMS",
          ctaSecondaryLabel: "Experience the Platform",
          mediaUrl: null,
          mediaAlt: null,
          sortOrder: 6,
        },
      ],
    },
    {
      slug: "about",
      title: "About RMS",
      sections: [
        {
          sectionKey: "about-vision",
          title: "Company Thesis",
          eyebrow: "About RMS",
          headline: "DESIGNED TO TURN FRAGMENTED SERVICE INTO CONNECTED INTELLIGENCE.",
          subheadline:
            "RMS is a hospitality technology company building unified operating software for modern food businesses.",
          body: "Hospitality teams rarely struggle from a lack of effort — they struggle because reservations, dining-floor devices, kitchen stations, POS billing, supplier stock, and guest communication operate in silos. RMS brings these workflows into a single system so teams spend less time reconciling tools and more time delivering remarkable service.",
          ctaPrimaryLabel: "Talk to RMS",
          ctaSecondaryLabel: "View Live Platform Demo",
          mediaUrl: "/screenshots/owner-dashboard.png",
          mediaAlt: "RMS Executive Command Center",
          sortOrder: 1,
        },
      ],
    },
    {
      slug: "solutions",
      title: "Solutions",
      sections: [
        {
          sectionKey: "solutions-header",
          title: "Solutions Overview",
          eyebrow: "Tailored By Format",
          headline: "BUILT FOR LEAN TRUCKS, NEIGHBOURHOOD CAFÉS, AND MULTI-OUTLET BRANDS.",
          subheadline:
            "One architectural core configured directly by our team to fit your service cadence, kitchen stations, and outlet footprint.",
          body: null,
          ctaPrimaryLabel: "Talk to RMS",
          ctaSecondaryLabel: null,
          mediaUrl: null,
          mediaAlt: null,
          sortOrder: 1,
        },
      ],
    },
    {
      slug: "demo",
      title: "Live Platform Demo",
      sections: [
        {
          sectionKey: "demo-hero",
          title: "Demo Showcase",
          eyebrow: "Platform Walkthrough",
          headline: "EXPERIENCE RMS ACROSS EVERY ROLE.",
          subheadline:
            "Explore the deployed product environment or speak directly with the RMS team to arrange a tailored walkthrough for your outlets.",
          body: "Personalized demos are arranged manually by our specialists after understanding your menu, kitchen layout, service style, and integration needs.",
          ctaPrimaryLabel: "Request Personalized Demo",
          ctaSecondaryLabel: "Open Deployed Demo App",
          mediaUrl: "/screenshots/owner-dashboard.png",
          mediaAlt: "RMS Owner Dashboard live interface",
          sortOrder: 1,
        },
      ],
    },
  ];

  for (const pageDef of cmsPages) {
    const page = await prisma.websitePage.upsert({
      where: { slug: pageDef.slug },
      update: {},
      create: {
        slug: pageDef.slug,
        title: pageDef.title,
        status: PublishStatus.PUBLISHED,
        publishedAt: new Date(),
        updatedById: superAdmin?.id ?? null,
      },
    });

    for (const sec of pageDef.sections) {
      const snapshot = {
        eyebrow: sec.eyebrow,
        headline: sec.headline,
        subheadline: sec.subheadline,
        body: sec.body,
        ctaPrimaryLabel: sec.ctaPrimaryLabel,
        ctaSecondaryLabel: sec.ctaSecondaryLabel,
        mediaUrl: sec.mediaUrl,
        mediaAlt: sec.mediaAlt,
        isVisible: true,
      } as Prisma.InputJsonValue;

      await prisma.websiteSection.upsert({
        where: { pageId_sectionKey: { pageId: page.id, sectionKey: sec.sectionKey } },
        update: {},
        create: {
          pageId: page.id,
          sectionKey: sec.sectionKey,
          title: sec.title,
          eyebrow: sec.eyebrow,
          headline: sec.headline,
          subheadline: sec.subheadline,
          body: sec.body,
          ctaPrimaryLabel: sec.ctaPrimaryLabel,
          ctaSecondaryLabel: sec.ctaSecondaryLabel,
          mediaUrl: sec.mediaUrl,
          mediaAlt: sec.mediaAlt,
          isVisible: true,
          status: PublishStatus.PUBLISHED,
          draftJson: snapshot,
          publishedJson: snapshot,
          sortOrder: sec.sortOrder,
        },
      });
    }
  }

  // 8. Seed FAQs (Honest direct-sales FAQs)
  const faqsData = [
    {
      question: "Can we purchase or activate RMS directly online?",
      answer:
        "No. RMS operates exclusively on a consultative direct-sales model. Every café, food truck, restaurant, and hospitality group connects directly with our team so we can scope your menu, outlets, workflows, hardware, and pricing accurately before onboarding.",
      category: "Sales & Onboarding",
      sortOrder: 1,
    },
    {
      question: "How does a product demonstration work?",
      answer:
        "Submitting a demo enquiry puts you directly in touch with an RMS advisor. We do not use automated calendar confirmations—our team reaches out to understand your operations and manually arranges a focused walkthrough tailored to your business.",
      category: "Demo & Walkthrough",
      sortOrder: 2,
    },
    {
      question: "Are WhatsApp, telephony, SMS, or payment gateway charges included in the plan fee?",
      answer:
        "No third-party provider fees are bundled as unlimited. Official Meta WhatsApp Cloud API conversation fees, telephony minutes for voice workflows, SMS OTPs, and payment gateway settlement charges (such as Razorpay or Stripe) apply separately based on configured usage and are discussed transparently during quotation.",
      category: "Pricing & Usage",
      sortOrder: 3,
    },
    {
      question: "Which capabilities are live today versus configurable or upcoming?",
      answer:
        "The live RMS platform includes Owner & Manager dashboards, Waiter Mobile PWA, Station-Routed KDS/KOT, POS billing & Cash Drawer Z-reports, HMAC-signed Table QR ordering, Recipe BOM inventory & draft supplier POs, WhatsApp reservation/review/promo automation (Sandbox & Meta Cloud ready), and Multi-Outlet tenant isolation. Features such as live AI Voice Receptionist telephony (Twilio/Vapi/LiveKit), loyalty punch-cards, and live payment gateway webhooks are implemented with custom configuration or upcoming roadmap milestones.",
      category: "Product Readiness",
      sortOrder: 4,
    },
    {
      question: "What hardware is required to run RMS?",
      answer:
        "RMS runs in modern browsers across desktops, KDS tablets, and waiter smartphones (including installable PWA offline draft support). Browser-based thermal printing works out of the box, and LAN ESC/POS silent thermal printers can be connected via a local relay bridge.",
      category: "Hardware & Setup",
      sortOrder: 5,
    },
  ];

  const existingFaqs = await prisma.fAQ.count();
  if (existingFaqs === 0) {
    for (const faq of faqsData) {
      await prisma.fAQ.create({
        data: {
          question: faq.question,
          answer: faq.answer,
          category: faq.category,
          isPublished: true,
          sortOrder: faq.sortOrder,
        },
      });
    }
  }

  // 9. Seed SEO Settings for all public routes
  const seoRoutes = [
    {
      pageSlug: "home",
      title: "RMS — The Intelligence Behind Every Great Service",
      metaDescription:
        "An intelligent operating platform connecting customer interactions, kitchen execution, billing, inventory, and analytics for modern food businesses.",
      canonicalPath: "/",
    },
    {
      pageSlug: "features",
      title: "Platform Capabilities | RMS — Restaurant Management System",
      metaDescription:
        "Explore live operational, customer experience, recipe BOM inventory, WhatsApp automation, and executive intelligence capabilities inside RMS.",
      canonicalPath: "/features",
    },
    {
      pageSlug: "solutions",
      title: "Hospitality Solutions | Food Trucks, Cafés, Restaurants & Chains | RMS",
      metaDescription:
        "Discover how RMS adapts to lean food trucks, neighborhood cafés, full-service restaurants, and multi-outlet hospitality brands.",
      canonicalPath: "/solutions",
    },
    {
      pageSlug: "pricing",
      title: "Plans & Direct Advisory | RMS — Restaurant Management System",
      metaDescription:
        "Transparent Starter, Pro, and Custom packages with direct sales consultation, tailored setup, and modular add-ons.",
      canonicalPath: "/pricing",
    },
    {
      pageSlug: "demo",
      title: "Experience RMS | Product Walkthrough & Live Environment",
      metaDescription:
        "Explore genuine RMS workspaces and request a personalized product demonstration directly from our team.",
      canonicalPath: "/demo",
    },
    {
      pageSlug: "about",
      title: "About RMS | Hospitality Operating Intelligence",
      metaDescription:
        "Why RMS builds unified operating systems for modern restaurants, cafés, and culinary groups.",
      canonicalPath: "/about",
    },
    {
      pageSlug: "contact",
      title: "Talk to RMS | Direct Sales & Deployment Enquiries",
      metaDescription:
        "Connect directly with the RMS team for consultations, live walkthroughs, pricing quotes, and custom deployments.",
      canonicalPath: "/contact",
    },
    {
      pageSlug: "privacy",
      title: "Privacy Policy | RMS — Restaurant Management System",
      metaDescription:
        "How RMS handles business enquiry data and company website communications.",
      canonicalPath: "/privacy",
    },
    {
      pageSlug: "terms",
      title: "Terms of Service | RMS — Restaurant Management System",
      metaDescription:
        "Commercial advisory terms and engagement policies for RMS website enquiries.",
      canonicalPath: "/terms",
    },
  ];

  for (const s of seoRoutes) {
    await prisma.sEOSettings.upsert({
      where: { pageSlug: s.pageSlug },
      update: {},
      create: {
        pageSlug: s.pageSlug,
        title: s.title,
        metaDescription: s.metaDescription,
        ogTitle: s.title,
        ogDescription: s.metaDescription,
        ogImageUrl: "/screenshots/owner-dashboard.png",
        canonicalPath: s.canonicalPath,
        robotsIndex: true,
        robotsFollow: true,
      },
    });
  }

  // Note: Zero fake Testimonials are seeded (Section 18: "Never create fake testimonials or customer logos").
  // Seed one internal audit log marker if empty.
  const auditCount = await prisma.auditLog.count();
  if (auditCount === 0) {
    await prisma.auditLog.create({
      data: {
        adminUserId: superAdmin?.id ?? null,
        actorEmail: superAdmin?.email ?? "system-seed",
        action: "SYSTEM_SEED",
        entityType: "System",
        summary: "Initialized RMS company website catalog, CMS pages, pricing packages, and SEO defaults.",
        metadataJson: {
          seededBy: "prisma/seed.ts",
          catalogOnly,
          salesAdvisorProvisioned: Boolean(salesAdminId),
          leadsCount: 0,
        },
      },
    });
  }

  // Touch unused enum imports cleanly only if needed in seed extensions
  void BusinessType;
  void ContactMethod;
  void DemoRequestStatus;
  void EnquiryType;
  void LeadSource;
  void LeadStatus;

  console.log("RMS company website seed complete:", {
    superAdmin: superAdmin?.email ?? (catalogOnly ? "catalog-only" : null),
    catalogOnly,
    salesAdminProvisioned: Boolean(salesAdminId),
    plans: plansData.length,
    features: featuresData.length,
    addOns: addOnsData.length,
  });
}

runCompanySeed()
  .catch((err) => {
    console.error("Company seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
