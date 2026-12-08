import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { prisma } from "@/lib/db";
import { isCloudinaryConfigured } from "@/lib/cloudinary";
import { isResendConfigured } from "@/lib/email";
import { formatIstDateTime } from "@/lib/utils";
import { LEAD_STATUS_LABELS } from "@/lib/validation";

export default async function AdminDashboardPage() {
  const [
    totalLeads,
    newEnquiries,
    contactedLeads,
    demoRequests,
    arrangedDemos,
    convertedLeads,
    recentLeads,
    recentAudit,
    company,
  ] = await Promise.all([
    prisma.lead.count(),
    prisma.lead.count({ where: { status: "NEW" } }),
    prisma.lead.count({ where: { status: "CONTACTED" } }),
    prisma.demoBooking.count(),
    prisma.demoBooking.count({ where: { arrangementStatus: "ARRANGED_MANUALLY" } }),
    prisma.lead.count({ where: { status: "CONVERTED" } }),
    prisma.lead.findMany({
      orderBy: { createdAt: "desc" },
      take: 6,
      include: { demoRequest: true },
    }),
    prisma.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 8,
    }),
    prisma.companySettings.findUnique({
      where: { id: "company_default" },
      select: { salesEmail: true, companyEmail: true, canonicalBaseUrl: true },
    }),
  ]);

  const cloudinaryReady = isCloudinaryConfigured();
  const resendKeySet = Boolean(process.env.RESEND_API_KEY?.trim());
  const notificationRecipientReady = Boolean(
    process.env.LEAD_NOTIFICATION_EMAIL?.trim() ||
      company?.salesEmail?.trim() ||
      company?.companyEmail?.trim(),
  );
  const resendFullyReady = isResendConfigured(
    company?.salesEmail || company?.companyEmail || null,
  );
  const authSecretReady = Boolean(process.env.AUTH_SECRET?.trim().length);

  const metrics = [
    { label: "Total Leads", value: totalLeads, href: "/admin/leads" },
    { label: "New Enquiries", value: newEnquiries, href: "/admin/leads" },
    { label: "Contacted Leads", value: contactedLeads, href: "/admin/leads" },
    { label: "Demo Requests", value: demoRequests, href: "/admin/demos" },
    { label: "Arranged Demos", value: arrangedDemos, href: "/admin/demos" },
    { label: "Converted Leads", value: convertedLeads, href: "/admin/leads" },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 border-b border-[#EAE5DC]/10 pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#83B8B0]">
            Company Website Control Room
          </p>
          <h1 className="mt-2 font-serif text-3xl text-[#EAE5DC] sm:text-4xl">
            Sales Pipeline &amp; CMS Overview
          </h1>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            href="/admin/leads"
            className="inline-flex items-center gap-2 rounded-full bg-[#EAE5DC] px-4 py-2 text-xs font-semibold text-[#090D12] hover:bg-[#D6C6B0]"
          >
            Manage CRM Leads
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            href="/admin/company"
            className="inline-flex items-center gap-2 rounded-full border border-[#EAE5DC]/20 bg-[#151D27] px-4 py-2 text-xs font-medium text-[#EAE5DC] hover:border-[#83B8B0]"
          >
            Company Settings
          </Link>
        </div>
      </div>

      {/* Metrics Strip */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        {metrics.map((m) => (
          <Link
            key={m.label}
            href={m.href}
            className="rounded-2xl border border-[#EAE5DC]/12 bg-[#090D12] p-5 transition-colors hover:border-[#83B8B0]/50"
          >
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#A8B8C8]">
              {m.label}
            </p>
            <p className="mt-2 font-serif text-4xl text-[#EAE5DC]">{m.value}</p>
          </Link>
        ))}
      </div>

      {/* System Integration Status (Boolean status only — zero secret values exposed) */}
      <div className="rounded-2xl border border-[#EAE5DC]/12 bg-[#090D12] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#EAE5DC]/10">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#83B8B0]">
            Production Services Readiness
          </p>
          <Link href="/admin/company" className="text-xs text-[#D6C6B0] hover:underline">
            Configure Email &amp; Canonical URL →
          </Link>
        </div>
        <div className="mt-3 grid grid-cols-1 gap-3 text-xs sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-[#EAE5DC]/10 bg-[#151D27]/60 px-3.5 py-2.5">
            <span className="text-[#A8B8C8]">PostgreSQL CRM / CMS</span>
            <p className="mt-0.5 font-semibold text-[#83B8B0]">Connected</p>
          </div>
          <div className="rounded-xl border border-[#EAE5DC]/10 bg-[#151D27]/60 px-3.5 py-2.5">
            <span className="text-[#A8B8C8]">Cloudinary Media Storage</span>
            <p className={`mt-0.5 font-semibold ${cloudinaryReady ? "text-[#83B8B0]" : "text-amber-300"}`}>
              {cloudinaryReady ? "Configured" : "Env Vars Missing"}
            </p>
          </div>
          <div className="rounded-xl border border-[#EAE5DC]/10 bg-[#151D27]/60 px-3.5 py-2.5">
            <span className="text-[#A8B8C8]">Resend Lead Emails</span>
            <p className={`mt-0.5 font-semibold ${resendFullyReady ? "text-[#83B8B0]" : "text-amber-300"}`}>
              {resendFullyReady
                ? "Ready"
                : resendKeySet && !notificationRecipientReady
                  ? "Missing Recipient Email"
                  : "Missing RESEND_API_KEY"}
            </p>
          </div>
          <div className="rounded-xl border border-[#EAE5DC]/10 bg-[#151D27]/60 px-3.5 py-2.5">
            <span className="text-[#A8B8C8]">Auth Signing Secret</span>
            <p className={`mt-0.5 font-semibold ${authSecretReady ? "text-[#83B8B0]" : "text-amber-300"}`}>
              {authSecretReady ? "Configured" : "Set AUTH_SECRET"}
            </p>
          </div>
        </div>
      </div>

      {/* Recent Enquiries + Recent Activity */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="rounded-2xl border border-[#EAE5DC]/12 bg-[#090D12] p-6 xl:col-span-7">
          <div className="flex items-center justify-between border-b border-[#EAE5DC]/10 pb-4">
            <h2 className="font-serif text-2xl text-[#EAE5DC]">Recent Enquiries</h2>
            <Link href="/admin/leads" className="text-xs text-[#83B8B0] hover:underline">
              View All →
            </Link>
          </div>

          {recentLeads.length === 0 ? (
            <p className="py-10 text-center text-sm text-[#A8B8C8]">
              No enquiries captured yet. Any contact, pricing, or demo request submitted on the public site appears here immediately.
            </p>
          ) : (
            <div className="divide-y divide-[#EAE5DC]/10">
              {recentLeads.map((lead) => (
                <div
                  key={lead.id}
                  className="flex flex-col justify-between gap-2 py-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <p className="text-sm font-semibold text-[#EAE5DC]">
                      {lead.businessName}{" "}
                      <span className="font-normal text-[#A8B8C8]">
                        · {lead.contactPerson}
                      </span>
                    </p>
                    <p className="mt-0.5 font-mono text-[11px] text-[#A8B8C8]">
                      {lead.referenceCode} · {lead.source} ·{" "}
                      {lead.interestedPlanName || lead.enquiryType}
                    </p>
                  </div>
                  <span className="inline-flex self-start rounded-full border border-[#83B8B0]/35 bg-[#83B8B0]/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#83B8B0]">
                    {LEAD_STATUS_LABELS[lead.status]}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-[#EAE5DC]/12 bg-[#090D12] p-6 xl:col-span-5">
          <div className="flex items-center justify-between border-b border-[#EAE5DC]/10 pb-4">
            <h2 className="font-serif text-2xl text-[#EAE5DC]">Recent Activity</h2>
            <Link href="/admin/audit-logs" className="text-xs text-[#83B8B0] hover:underline">
              Full Logs →
            </Link>
          </div>

          <div className="divide-y divide-[#EAE5DC]/10">
            {recentAudit.map((log) => (
              <div key={log.id} className="py-3.5">
                <p className="text-xs font-medium text-[#EAE5DC]">{log.summary}</p>
                <p className="mt-1 font-mono text-[10px] text-[#A8B8C8]">
                  {log.actorEmail} · {log.action} ·{" "}
                  {formatIstDateTime(log.createdAt)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
