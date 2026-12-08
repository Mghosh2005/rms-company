import { Resend } from "resend";

export interface LeadEmailNotificationInput {
  referenceCode: string;
  contactPerson: string;
  businessName: string;
  email: string;
  phone: string;
  businessType: string;
  outletsCount: number;
  interestedPlanName: string | null;
  interestedFeatures: string[];
  preferredContactMethod: string;
  preferredTimeframe: string | null;
  message: string | null;
  source: string;
  enquiryType: string;
  isDemoEnquiry: boolean;
}

export interface EmailSendOutcome {
  sent: boolean;
  skipped?: boolean;
  messageId?: string;
  reason?: string;
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function isResendConfigured(recipientFallback?: string | null): boolean {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const recipient =
    process.env.LEAD_NOTIFICATION_EMAIL?.trim() || recipientFallback?.trim();
  return Boolean(apiKey && recipient);
}

export async function sendLeadNotificationEmail(
  lead: LeadEmailNotificationInput,
  recipientFallback?: string | null,
): Promise<EmailSendOutcome> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const toEmail =
    process.env.LEAD_NOTIFICATION_EMAIL?.trim() || recipientFallback?.trim();

  if (!apiKey) {
    return { sent: false, skipped: true, reason: "RESEND_API_KEY not configured" };
  }
  if (!toEmail) {
    return {
      sent: false,
      skipped: true,
      reason: "LEAD_NOTIFICATION_EMAIL and CompanySettings sales/company email not configured",
    };
  }

  const fromAddress =
    process.env.RESEND_FROM_EMAIL?.trim() || "RMS Advisory <onboarding@resend.dev>";

  const subjectPrefix = lead.isDemoEnquiry ? "New Demo Request" : "New Sales Enquiry";
  const subject = `[${lead.referenceCode}] ${subjectPrefix} — ${lead.businessName}`;

  const featuresList =
    lead.interestedFeatures.length > 0
      ? lead.interestedFeatures.join(", ")
      : "None specified";

  const rows: Array<[string, string]> = [
    ["Reference Code", lead.referenceCode],
    ["Enquiry Type", lead.isDemoEnquiry ? "Product Demo Request (Manual Arrangement)" : lead.enquiryType],
    ["Website Source", lead.source],
    ["Contact Person", lead.contactPerson],
    ["Business Name", lead.businessName],
    ["Work Email", lead.email],
    ["Phone / WhatsApp", lead.phone],
    ["Business Segment", lead.businessType],
    ["Outlets Count", String(lead.outletsCount)],
    ["Interested Plan", lead.interestedPlanName || "Discuss best fit with RMS"],
    ["Preferred Contact", lead.preferredContactMethod],
    ...(lead.preferredTimeframe
      ? ([["Preferred Window", lead.preferredTimeframe]] as Array<[string, string]>)
      : []),
    ["Capabilities", featuresList],
  ];

  const htmlRows = rows
    .map(
      ([label, val]) =>
        `<tr><td style="padding:8px 12px;border-bottom:1px solid #202B37;color:#A8B8C8;font-size:12px;text-transform:uppercase;letter-spacing:0.08em;width:180px;">${escapeHtml(
          label,
        )}</td><td style="padding:8px 12px;border-bottom:1px solid #202B37;color:#EAE5DC;font-size:14px;">${escapeHtml(
          val,
        )}</td></tr>`,
    )
    .join("");

  const html = `
    <div style="background:#090D12;color:#EAE5DC;font-family:Arial,Helvetica,sans-serif;padding:28px;">
      <div style="max-width:640px;margin:0 auto;background:#151D27;border:1px solid #202B37;border-radius:16px;padding:24px;">
        <p style="margin:0 0 8px;color:#83B8B0;font-size:11px;letter-spacing:0.18em;text-transform:uppercase;">
          RMS Direct Sales CRM Notification
        </p>
        <h1 style="margin:0 0 16px;font-size:22px;color:#EAE5DC;">
          ${escapeHtml(subjectPrefix)}: ${escapeHtml(lead.businessName)}
        </h1>
        <table style="width:100%;border-collapse:collapse;background:#090D12;border-radius:10px;overflow:hidden;">
          ${htmlRows}
        </table>
        ${
          lead.message
            ? `<div style="margin-top:16px;padding:14px;background:#090D12;border-radius:10px;border:1px solid #202B37;">
                <p style="margin:0 0 6px;color:#83B8B0;font-size:11px;text-transform:uppercase;letter-spacing:0.08em;">Customer Message</p>
                <p style="margin:0;color:#EAE5DC;font-size:14px;line-height:1.5;white-space:pre-line;">${escapeHtml(
                  lead.message,
                )}</p>
              </div>`
            : ""
        }
        <p style="margin:18px 0 0;color:#A8B8C8;font-size:12px;line-height:1.5;">
          No self-service slot or subscription was activated automatically. Follow up via ${escapeHtml(
            lead.preferredContactMethod,
          )} and manage status in /admin/leads.
        </p>
      </div>
    </div>
  `;

  const text = [
    `${subjectPrefix} (${lead.referenceCode})`,
    ...rows.map(([k, v]) => `${k}: ${v}`),
    lead.message ? `Message: ${lead.message}` : "",
    "",
    "Follow up manually via the RMS Admin CRM (/admin/leads).",
  ]
    .filter(Boolean)
    .join("\n");

  try {
    const resend = new Resend(apiKey);
    const { data, error } = await resend.emails.send({
      from: fromAddress,
      to: [toEmail],
      replyTo: lead.email,
      subject,
      html,
      text,
    });

    if (error) {
      return { sent: false, reason: error.message || "Resend API rejected email" };
    }

    return { sent: true, messageId: data?.id };
  } catch (err) {
    return {
      sent: false,
      reason: err instanceof Error ? err.message : "Resend request failed",
    };
  }
}
