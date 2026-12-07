"use client";

import React from "react";
import Image from "next/image";
import { EditorialReveal, SectionEyebrow } from "@/components/ui/editorial";
import type { ResolvedSection } from "@/lib/cms";

const MOVING_PARTS = [
  {
    code: "01",
    label: "Customer enquiries",
    detail: "Late-night calls and WhatsApp messages asking for tables, timings, or menu availability.",
  },
  {
    code: "02",
    label: "Reservations",
    detail: "Manual confirmation chases, forgotten holds, and unrecovered empty covers from no-shows.",
  },
  {
    code: "03",
    label: "Orders",
    detail: "Dine-in waiters, QR table scans, direct pickup, and delivery channels competing for counter attention.",
  },
  {
    code: "04",
    label: "Kitchen communication",
    detail: "Paper slips, missed dietary notes, and stations finishing courses out of sync.",
  },
  {
    code: "05",
    label: "Billing",
    detail: "Split checks, GST/VAT adjustments, discount approvals, and end-of-night cash reconciliation.",
  },
  {
    code: "06",
    label: "Inventory",
    detail: "Quiet ingredient depletion unnoticed until a signature dish runs out mid-Friday service.",
  },
  {
    code: "07",
    label: "Staff",
    detail: "Last-minute shift absences, clock-in accountability, and section handoffs under rush.",
  },
  {
    code: "08",
    label: "Customer relationships",
    detail: "First-time visitors leaving without recognition, follow-up, or private recovery when service slips.",
  },
  {
    code: "09",
    label: "Business performance",
    detail: "Fragmented daily snapshots leaving owners piecing together revenue across spreadsheets.",
  },
];

export function RealitySection({ section }: { section?: ResolvedSection }) {
  if (section && !section.isVisible) return null;

  return (
    <section
      id="reality"
      className="relative border-t border-[#EAE5DC]/10 bg-[#090D12] py-20 sm:py-28 lg:py-36"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left Sticky Editorial Frame */}
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-28 space-y-8">
              <EditorialReveal>
                <SectionEyebrow>
                  {section?.eyebrow || "01 · The Service Reality"}
                </SectionEyebrow>
                <h2 className="mt-4 font-serif text-4xl leading-[0.98] tracking-tight text-[#EAE5DC] sm:text-5xl lg:text-6xl">
                  {section?.headline || "EVERY SERVICE IS A HUNDRED MOVING PARTS."}
                </h2>
                <p className="mt-5 text-base leading-relaxed text-[#A8B8C8]">
                  {section?.subheadline ||
                    "Customer enquiries, reservations, walk-ins, kitchen tickets, billing, inventory, staff rosters, and guest follow-ups shouldn't live inside disconnected tools."}
                </p>
              </EditorialReveal>

              <EditorialReveal delay={0.12}>
                <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-[#EAE5DC]/12 bg-[#151D27]">
                  <Image
                    src={section?.mediaUrl || "/images/interior-dining.png"}
                    alt={section?.mediaAlt || "Restaurant dining room during peak service"}
                    fill
                    sizes="(max-width: 1024px) 100vw, 480px"
                    className="object-cover object-center brightness-75 contrast-110 saturate-[0.78]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#090D12] via-[#090D12]/25 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-6">
                    <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#D6C6B0]">
                      Peak Hour Friction
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#EAE5DC]/90">
                      {section?.body ||
                        "When order channels, kitchen slips, stock registers, and guest communication fall out of sync, peak service turns reactive."}
                    </p>
                  </div>
                </div>
              </EditorialReveal>
            </div>
          </div>

          {/* Right Progressive Operational Breakdown */}
          <div className="lg:col-span-7">
            <div className="divide-y divide-[#EAE5DC]/10 border-y border-[#EAE5DC]/10">
              {MOVING_PARTS.map((item, idx) => (
                <EditorialReveal
                  key={item.code}
                  delay={Math.min(idx * 0.04, 0.25)}
                  y={18}
                  className="group py-6 sm:py-7"
                >
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-baseline">
                    <span className="font-mono text-xs tracking-[0.2em] text-[#83B8B0] sm:col-span-2">
                      {item.code}
                    </span>
                    <h3 className="font-serif text-2xl tracking-tight text-[#EAE5DC] transition-colors group-hover:text-[#D6C6B0] sm:col-span-4 sm:text-3xl">
                      {item.label}
                    </h3>
                    <p className="text-sm leading-relaxed text-[#A8B8C8] sm:col-span-6">
                      {item.detail}
                    </p>
                  </div>
                </EditorialReveal>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
