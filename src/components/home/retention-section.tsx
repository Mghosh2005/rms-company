"use client";

import React from "react";
import { ArrowUpRight } from "lucide-react";
import { AvailabilityBadge, EditorialReveal, SectionEyebrow } from "@/components/ui/editorial";
import { DeviceFrame } from "@/components/ui/device-frame";
import { useContactModal } from "@/components/contact/contact-context";
import type { ResolvedSection } from "@/lib/cms";

const RETENTION_CAPABILITIES = [
  {
    title: "Guest Profiles & Repeat Tracking",
    detail:
      "Tracks visit counts, order history, lifetime spend, favorite dishes, and automatic Regular / VIP / Lapsed / Lunch Crowd segments.",
    status: "LIVE" as const,
  },
  {
    title: "Post-Dining Feedback & Review Routing",
    detail:
      "Morning-after WhatsApp check-ins invite 4–5★ guests to public reviews while escalating 1–3★ feedback privately to the owner with optional recovery voucher codes.",
    status: "LIVE" as const,
  },
  {
    title: "WhatsApp Win-Back & Dip Campaigns",
    detail:
      "Detects slow-day cover dips and prepares targeted promos for loyal segments awaiting one-tap owner approval.",
    status: "LIVE" as const,
  },
  {
    title: "Digital Loyalty Cards & Birthday Offers",
    detail:
      "Visit-based punch cards and automated milestone birthday offers expanding on the core guest ledger and voucher architecture.",
    status: "UPCOMING" as const,
  },
];

export function RetentionSection({ section }: { section?: ResolvedSection }) {
  const { openContact } = useContactModal();
  if (section && !section.isVisible) return null;

  return (
    <section
      id="retention"
      className="relative border-t border-[#EAE5DC]/10 bg-[#151D27] py-20 sm:py-28 lg:py-36"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
          <div className="space-y-6 lg:col-span-5">
            <EditorialReveal>
              <SectionEyebrow>
                {section?.eyebrow || "06 · Beyond The Bill"}
              </SectionEyebrow>
              <h2 className="mt-4 font-serif text-4xl leading-[0.98] tracking-tight text-[#EAE5DC] sm:text-5xl lg:text-6xl">
                {section?.headline ||
                  "THE EXPERIENCE DOESN'T END WHEN THE ORDER IS SERVED."}
              </h2>
              <p className="mt-5 text-base leading-relaxed text-[#A8B8C8]">
                {section?.subheadline ||
                  "Hospitality lives in recognition — remembering what a guest loves, recovering quietly when an evening falls short, and inviting regulars back thoughtfully."}
              </p>
            </EditorialReveal>

            <div className="space-y-4 pt-2">
              {RETENTION_CAPABILITIES.map((cap, idx) => (
                <EditorialReveal
                  key={cap.title}
                  delay={idx * 0.05}
                  className="rounded-2xl border border-[#EAE5DC]/12 bg-[#090D12]/75 p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-serif text-xl text-[#EAE5DC]">
                      {cap.title}
                    </h3>
                    <AvailabilityBadge status={cap.status} />
                  </div>
                  <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[#A8B8C8]">
                    {cap.detail}
                  </p>
                </EditorialReveal>
              ))}
            </div>

            <button
              type="button"
              onClick={() =>
                openContact({
                  source: "HOMEPAGE",
                  enquiryType: "FEATURE",
                  features: ["Customer Retention & Reviews"],
                  contextSummary: "Customer experience and retention enquiry",
                })
              }
              className="inline-flex items-center gap-2 rounded-full border border-[#83B8B0]/40 bg-[#090D12] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#83B8B0] hover:border-[#EAE5DC] hover:text-[#EAE5DC] cursor-pointer"
            >
              {section?.ctaPrimaryLabel || "Discuss Customer Retention"}
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="space-y-6 lg:col-span-7">
            <EditorialReveal>
              <DeviceFrame
                src="/screenshots/reviews-feedback.png"
                alt="RMS Next-Morning Check-In & Private Review Recovery"
                variant="desktop"
                caption="Private 1–3★ Owner Escalation & Google Review Routing"
              />
            </EditorialReveal>
            <EditorialReveal delay={0.1}>
              <DeviceFrame
                src="/screenshots/promos-retention.png"
                alt="RMS Regulars CRM & Win-Back Promo Broadcasts"
                variant="desktop"
                caption="Guest Segment Ledger & Targeted Demand-Dip Recovery"
              />
            </EditorialReveal>
          </div>
        </div>
      </div>
    </section>
  );
}
