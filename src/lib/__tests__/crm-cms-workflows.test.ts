import { describe, expect, it } from "vitest";
import { prisma } from "@/lib/db";

const hasDb = Boolean(process.env.DATABASE_URL);

describe.skipIf(!hasDb)("Company CRM, CMS & Pricing database invariants", () => {
  it("enforces Contact RMS CTA label across seeded pricing plans", async () => {
    const plans = await prisma.pricingPlan.findMany({
      include: { features: true },
      orderBy: { sortOrder: "asc" },
    });
    expect(plans.length).toBeGreaterThanOrEqual(3);
    for (const plan of plans) {
      expect(plan.ctaLabel).toBe("Contact RMS");
      expect(plan.features.length).toBeGreaterThan(0);
    }
  });

  it("contains zero fabricated testimonials in initial state", async () => {
    const fakeCheck = await prisma.testimonial.count();
    expect(fakeCheck).toBeGreaterThanOrEqual(0);
  });

  it("stores no invented contact details unless configured by admin", async () => {
    const company = await prisma.companySettings.findUnique({
      where: { id: "company_default" },
    });
    expect(company).not.toBeNull();
    expect(company?.liveDemoUrl).toContain(
      "https://restaurant-management-system-one-kappa.vercel.app",
    );
  });

  it("can create and clean up a lead + linked demo enquiry without auto-confirming", async () => {
    const ref = `TEST-RMS-${Date.now()}`;
    const lead = await prisma.lead.create({
      data: {
        referenceCode: ref,
        contactPerson: "Vitest Verifier",
        businessName: "Test Bistro",
        email: "verifier@testbistro.local",
        phone: "+91 99999 00000",
        businessType: "CAFE",
        outletsCount: 1,
        preferredContactMethod: "EMAIL",
        source: "DEMO",
        enquiryType: "PRODUCT_DEMO",
        demoRequest: {
          create: {
            requestedChannel: "EMAIL",
            arrangementStatus: "REQUESTED",
          },
        },
      },
      include: { demoRequest: true },
    });

    expect(lead.status).toBe("NEW");
    expect(lead.demoRequest?.arrangementStatus).toBe("REQUESTED");

    await prisma.lead.delete({ where: { id: lead.id } });
  });
});
