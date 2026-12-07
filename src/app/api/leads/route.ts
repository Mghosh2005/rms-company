import crypto from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { DemoRequestStatus, EnquiryType, LeadSource } from "@prisma/client";
import { prisma } from "@/lib/db";
import { checkRateLimit, extractClientIp } from "@/lib/rate-limit";
import { cleanOptionalText, publicLeadSchema } from "@/lib/validation";

async function dispatchOptionalSalesNotification(lead: {
  referenceCode: string;
  contactPerson: string;
  businessName: string;
  email: string;
  phone: string;
  businessType: string;
  outletsCount: number;
  interestedPlanName: string | null;
  source: string;
  enquiryType: string;
}) {
  const webhookUrl = process.env.LEAD_NOTIFICATION_WEBHOOK_URL?.trim();
  if (!webhookUrl) return { sent: false, reason: "LEAD_NOTIFICATION_WEBHOOK_URL not configured" };

  try {
    const res = await fetch(webhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(process.env.LEAD_NOTIFICATION_WEBHOOK_SECRET
          ? { "x-rms-webhook-secret": process.env.LEAD_NOTIFICATION_WEBHOOK_SECRET }
          : {}),
      },
      body: JSON.stringify({
        event: "rms.lead.created",
        lead,
        timestamp: new Date().toISOString(),
      }),
      signal: AbortSignal.timeout(5000),
    });
    return { sent: res.ok, status: res.status };
  } catch (err) {
    console.warn("Lead notification webhook failed:", err);
    return { sent: false, reason: "Webhook request failed" };
  }
}

export async function POST(req: NextRequest) {
  try {
    const ip = extractClientIp(req);
    const limit = checkRateLimit(`public-lead:${ip}`, 10, 15 * 60_000);
    if (!limit.allowed) {
      return NextResponse.json(
        {
          ok: false,
          error: "Too many enquiries submitted recently. Please wait a few minutes before retrying.",
        },
        { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } },
      );
    }

    const json = await req.json();
    const parsed = publicLeadSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: parsed.error.issues[0]?.message || "Please review the highlighted fields.",
          issues: parsed.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    const data = parsed.data;
    const referenceCode = `RMS-${new Date().getFullYear()}-${crypto
      .randomBytes(3)
      .toString("hex")
      .toUpperCase()}`;

    let matchedPlanId: string | null = null;
    let resolvedPlanName = cleanOptionalText(data.interestedPlanName);

    if (data.interestedPlanSlug) {
      const plan = await prisma.pricingPlan.findUnique({
        where: { slug: data.interestedPlanSlug },
        select: { id: true, name: true },
      });
      if (plan) {
        matchedPlanId = plan.id;
        resolvedPlanName = resolvedPlanName ?? plan.name;
      }
    }

    const isDemoEnquiry =
      data.enquiryType === EnquiryType.PRODUCT_DEMO || data.source === LeadSource.DEMO;

    const lead = await prisma.$transaction(async (tx) => {
      const created = await tx.lead.create({
        data: {
          referenceCode,
          contactPerson: data.contactPerson,
          businessName: data.businessName,
          email: data.email.toLowerCase(),
          phone: data.phone,
          businessType: data.businessType,
          outletsCount: data.outletsCount,
          interestedPlanId: matchedPlanId,
          interestedPlanName: resolvedPlanName,
          interestedFeatures: data.interestedFeatures,
          preferredContactMethod: data.preferredContactMethod,
          message: cleanOptionalText(data.message),
          source: data.source,
          enquiryType: data.enquiryType,
          contextSummary: cleanOptionalText(data.contextSummary),
          activities: {
            create: {
              actorName: data.contactPerson,
              activityType: "ENQUIRY_RECEIVED",
              detail: isDemoEnquiry
                ? `Submitted product demo enquiry via ${data.source} (${data.preferredContactMethod}). Awaiting manual RMS outreach.`
                : `Submitted direct enquiry via ${data.source} (${data.preferredContactMethod}).`,
            },
          },
        },
      });

      if (isDemoEnquiry) {
        await tx.demoBooking.create({
          data: {
            leadId: created.id,
            requestedChannel: data.preferredContactMethod,
            preferredTimeframe: cleanOptionalText(data.preferredTimeframe),
            notes: cleanOptionalText(data.message),
            arrangementStatus: DemoRequestStatus.REQUESTED,
          },
        });
      }

      return created;
    });

    await dispatchOptionalSalesNotification({
      referenceCode: lead.referenceCode,
      contactPerson: lead.contactPerson,
      businessName: lead.businessName,
      email: lead.email,
      phone: lead.phone,
      businessType: lead.businessType,
      outletsCount: lead.outletsCount,
      interestedPlanName: lead.interestedPlanName,
      source: lead.source,
      enquiryType: lead.enquiryType,
    });

    return NextResponse.json(
      {
        ok: true,
        confirmationMessage:
          "Thank you for your interest in RMS. Our team will contact you shortly to understand your requirements and discuss the next steps.",
        data: {
          id: lead.id,
          referenceCode: lead.referenceCode,
          isDemoEnquiry,
        },
      },
      { status: 201 },
    );
  } catch (err) {
    console.error("Lead submission error:", err);
    return NextResponse.json(
      { ok: false, error: "Unable to record your enquiry right now. Please try again." },
      { status: 500 },
    );
  }
}
