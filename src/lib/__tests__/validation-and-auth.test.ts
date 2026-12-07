import { describe, expect, it } from "vitest";
import { signAdminToken, verifyAdminToken } from "@/lib/auth";
import { AdminRole } from "@prisma/client";
import {
  companySettingsSchema,
  formatWhatsAppHref,
  pricingPlanSchema,
  publicLeadSchema,
} from "@/lib/validation";

describe("Admin token security", () => {
  it("signs and verifies valid admin tokens and rejects tampered payloads", () => {
    const token = signAdminToken({
      userId: "user_1",
      sessionId: "sess_1",
      tokenId: "tok_123",
      role: AdminRole.SUPER_ADMIN,
      sessionVersion: 1,
    });

    const verified = verifyAdminToken(token);
    expect(verified).not.toBeNull();
    expect(verified?.userId).toBe("user_1");
    expect(verified?.role).toBe(AdminRole.SUPER_ADMIN);

    const [encoded, sig] = token.split(".");
    const tampered = `${encoded}.${sig.slice(0, -2)}xx`;
    expect(verifyAdminToken(tampered)).toBeNull();
    expect(verifyAdminToken("malformed")).toBeNull();
    expect(verifyAdminToken(undefined)).toBeNull();
  });

  it("rejects expired tokens", () => {
    const expired = signAdminToken(
      {
        userId: "user_1",
        sessionId: "sess_1",
        tokenId: "tok_123",
        role: AdminRole.ADMIN,
        sessionVersion: 1,
      },
      -1,
    );
    expect(verifyAdminToken(expired)).toBeNull();
  });
});

describe("Public enquiry & pricing validation rules", () => {
  it("validates public lead submissions strictly", () => {
    const valid = publicLeadSchema.safeParse({
      contactPerson: "Ananya Roy",
      businessName: "Kesar Table",
      email: "ananya@kesartable.example",
      phone: "+91 98000 12345",
      businessType: "RESTAURANT",
      outletsCount: 2,
      interestedPlanSlug: "pro",
      interestedFeatures: ["QR Menu & Ordering", "POS & Billing"],
      preferredContactMethod: "WHATSAPP",
      source: "PRICING",
      enquiryType: "PRICING",
    });
    expect(valid.success).toBe(true);

    const invalid = publicLeadSchema.safeParse({
      contactPerson: "A",
      businessName: "K",
      email: "not-an-email",
      phone: "12",
      businessType: "RESTAURANT",
    });
    expect(invalid.success).toBe(false);
  });

  it("formats valid WhatsApp links and rejects invalid strings", () => {
    expect(formatWhatsAppHref("+91 98765-43210", "Hello RMS")).toBe(
      "https://wa.me/919876543210?text=Hello%20RMS",
    );
    expect(formatWhatsAppHref("123", "Hello")).toBeNull();
    expect(formatWhatsAppHref(null)).toBeNull();
  });

  it("rejects unsafe URLs in company settings and empty pricing features", () => {
    const badSettings = companySettingsSchema.safeParse({
      companyName: "RMS",
      tagline: "Intelligence",
      liveDemoUrl: "javascript:alert(1)",
    });
    expect(badSettings.success).toBe(false);

    const badPlan = pricingPlanSchema.safeParse({
      slug: "Bad Slug!",
      name: "Starter",
      tagline: "Tagline",
      monthlyPriceLabel: "₹2,999/month",
      setupFeeLabel: "₹4,999",
      targetAudience: "Cafés",
      features: [],
    });
    expect(badPlan.success).toBe(false);
  });
});
