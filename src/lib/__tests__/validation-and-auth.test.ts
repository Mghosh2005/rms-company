import { describe, expect, it } from "vitest";
import { signAdminToken, verifyAdminToken, verifySameOriginRequest } from "@/lib/auth";
import {
  getCloudinaryCredentials,
  hasValidMediaMagicBytes,
  isCloudinaryConfigured,
} from "@/lib/cloudinary";
import { normalizePoolerDatabaseUrl } from "@/lib/db";
import { isResendConfigured, sendLeadNotificationEmail } from "@/lib/email";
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

describe("CSRF origin verification, Cloudinary validation, and Resend resilience", () => {
  it("blocks cross-origin and Sec-Fetch-Site cross-site mutations while allowing matching origin", () => {
    const safeGet = new Request("https://rms.example.com/api/admin/leads", { method: "GET" });
    expect(verifySameOriginRequest(safeGet).ok).toBe(true);

    const sameOriginPost = new Request("https://rms.example.com/api/admin/pricing", {
      method: "POST",
      headers: {
        host: "rms.example.com",
        origin: "https://rms.example.com",
        "sec-fetch-site": "same-origin",
      },
    });
    expect(verifySameOriginRequest(sameOriginPost).ok).toBe(true);

    const badOriginPost = new Request("https://rms.example.com/api/admin/pricing", {
      method: "POST",
      headers: {
        host: "rms.example.com",
        origin: "https://evil.example.net",
      },
    });
    expect(verifySameOriginRequest(badOriginPost).ok).toBe(false);

    const crossSiteFetch = new Request("https://rms.example.com/api/admin/pricing", {
      method: "DELETE",
      headers: {
        host: "rms.example.com",
        "sec-fetch-site": "cross-site",
      },
    });
    expect(verifySameOriginRequest(crossSiteFetch).ok).toBe(false);
  });

  it("validates image/video magic bytes and rejects spoofed binaries", () => {
    const validPng = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 1]);
    const validJpg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0]);
    const validWebp = Buffer.from("RIFF1234WEBP");
    const validMp4 = Buffer.from([0, 0, 0, 0x18, 0x66, 0x74, 0x79, 0x70, 0x6d, 0x70, 0x34, 0x32]);
    const spoofedHtml = Buffer.from("<script>alert(1)</script>");

    expect(hasValidMediaMagicBytes(validPng, "image/png")).toBe(true);
    expect(hasValidMediaMagicBytes(validJpg, "image/jpeg")).toBe(true);
    expect(hasValidMediaMagicBytes(validWebp, "image/webp")).toBe(true);
    expect(hasValidMediaMagicBytes(validMp4, "video/mp4")).toBe(true);
    expect(hasValidMediaMagicBytes(spoofedHtml, "image/png")).toBe(false);
    expect(hasValidMediaMagicBytes(spoofedHtml, "video/mp4")).toBe(false);
  });

  it("detects unconfigured Cloudinary and Resend safely without losing leads", async () => {
    const prevCloud = process.env.CLOUDINARY_CLOUD_NAME;
    const prevKey = process.env.CLOUDINARY_API_KEY;
    const prevSec = process.env.CLOUDINARY_API_SECRET;
    delete process.env.CLOUDINARY_CLOUD_NAME;
    delete process.env.CLOUDINARY_API_KEY;
    delete process.env.CLOUDINARY_API_SECRET;
    expect(isCloudinaryConfigured()).toBe(false);

    if (prevCloud !== undefined) process.env.CLOUDINARY_CLOUD_NAME = prevCloud;
    if (prevKey !== undefined) process.env.CLOUDINARY_API_KEY = prevKey;
    if (prevSec !== undefined) process.env.CLOUDINARY_API_SECRET = prevSec;

    const prevResend = process.env.RESEND_API_KEY;
    const prevLeadEmail = process.env.LEAD_NOTIFICATION_EMAIL;
    delete process.env.RESEND_API_KEY;
    delete process.env.LEAD_NOTIFICATION_EMAIL;

    expect(isResendConfigured(null)).toBe(false);
    const outcome = await sendLeadNotificationEmail({
      referenceCode: "RMS-2026-TEST01",
      contactPerson: "Ananya Roy",
      businessName: "Test Kitchen",
      email: "ananya@test.example",
      phone: "+91 98000 12345",
      businessType: "RESTAURANT",
      outletsCount: 1,
      interestedPlanName: "Pro",
      interestedFeatures: ["POS & Billing"],
      preferredContactMethod: "EMAIL",
      preferredTimeframe: null,
      message: "Checking Resend graceful skip.",
      source: "CONTACT",
      enquiryType: "GENERAL",
      isDemoEnquiry: false,
    });
    expect(outcome.sent).toBe(false);
    expect(outcome.skipped).toBe(true);

    if (prevResend !== undefined) process.env.RESEND_API_KEY = prevResend;
    if (prevLeadEmail !== undefined) process.env.LEAD_NOTIFICATION_EMAIL = prevLeadEmail;
  });

  it("normalizes Neon pooler URLs and supports CLOUDINARY_URL fallback parsing", () => {
    const normalized = normalizePoolerDatabaseUrl(
      "postgresql://user:pass@ep-cool-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require",
    );
    expect(normalized).toContain("pgbouncer=true");
    expect(normalized).toContain("connect_timeout=15");

    const prevUrl = process.env.CLOUDINARY_URL;
    const prevName = process.env.CLOUDINARY_CLOUD_NAME;
    const prevKey = process.env.CLOUDINARY_API_KEY;
    const prevSec = process.env.CLOUDINARY_API_SECRET;
    delete process.env.CLOUDINARY_CLOUD_NAME;
    delete process.env.CLOUDINARY_API_KEY;
    delete process.env.CLOUDINARY_API_SECRET;
    process.env.CLOUDINARY_URL = "cloudinary://key123:secret456@demo-cloud";

    const parsed = getCloudinaryCredentials();
    expect(parsed.cloudName).toBe("demo-cloud");
    expect(parsed.apiKey).toBe("key123");
    expect(parsed.apiSecret).toBe("secret456");

    if (prevUrl !== undefined) process.env.CLOUDINARY_URL = prevUrl;
    else delete process.env.CLOUDINARY_URL;
    if (prevName !== undefined) process.env.CLOUDINARY_CLOUD_NAME = prevName;
    if (prevKey !== undefined) process.env.CLOUDINARY_API_KEY = prevKey;
    if (prevSec !== undefined) process.env.CLOUDINARY_API_SECRET = prevSec;
  });
});
