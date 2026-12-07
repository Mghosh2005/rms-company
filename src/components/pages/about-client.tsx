"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, Play } from "lucide-react";
import { EditorialReveal, SectionEyebrow } from "@/components/ui/editorial";
import { DeviceFrame } from "@/components/ui/device-frame";
import { useContactModal } from "@/components/contact/contact-context";
import type { ResolvedSection } from "@/lib/cms";

const PILLARS = [
  {
    code: "01",
    title: "Why RMS Exists",
    body: "Modern hospitality teams operate inside tight margins and intense rush windows while stitching together separate booking tools, order tablets, paper kitchen slips, billing terminals, and stock spreadsheets. RMS replaces fragmented tools with one coherent operating core.",
  },
  {
    code: "02",
    title: "Connected Operations",
    body: "A verified guest QR order, a WhatsApp table hold, or a waiter handheld ticket updates the exact same order state, kitchen station screen, invoice ledger, and ingredient Bill of Materials automatically.",
  },
  {
    code: "03",
    title: "Responsible Automation",
    body: "Automation inside RMS assists staff rather than replacing human judgment — holding tables deterministically, auto-drafting supplier Purchase Orders for owner approval, escalating 1–3★ guest feedback privately, and allowing immediate human takeover on any guest thread.",
  },
  {
    code: "04",
    title: "Personal Partnership",
    body: "Every hospitality venue runs differently. We work directly with owners and culinary operators from discovery and live walkthroughs through menu BOM setup, workflow configuration, and multi-outlet rollout.",
  },
];

export function AboutClient({ section }: { section?: ResolvedSection }) {
  const { openContact } = useContactModal();

  return (
    <div className="bg-[#090D12] pt-32 pb-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="max-w-4xl border-b border-[#EAE5DC]/10 pb-14">
          <SectionEyebrow>{section?.eyebrow || "About RMS"}</SectionEyebrow>
          <h1 className="mt-4 font-serif text-4xl leading-[0.96] tracking-tight text-[#EAE5DC] sm:text-6xl lg:text-7xl">
            {section?.headline ||
              "DESIGNED TO TURN FRAGMENTED SERVICE INTO CONNECTED INTELLIGENCE."}
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#A8B8C8] sm:text-lg">
            {section?.subheadline ||
              "RMS is a hospitality technology company building unified operating systems for modern food businesses."}
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
          <div className="space-y-6 lg:col-span-5">
            <EditorialReveal>
              <h2 className="font-serif text-3xl text-[#EAE5DC] sm:text-4xl">
                Operating intelligence built around real service cadence.
              </h2>
              <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#A8B8C8]">
                {section?.body ||
                  "Hospitality teams rarely struggle from a lack of effort — they struggle because reservations, dining-floor devices, kitchen stations, POS billing, supplier stock, and guest communication operate in silos. RMS brings these workflows into a single system so teams spend less time reconciling tools and more time delivering remarkable service."}
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() =>
                    openContact({
                      source: "OTHER",
                      enquiryType: "GENERAL",
                      contextSummary: "About page — Talk to RMS",
                    })
                  }
                  className="rms-slide-btn inline-flex h-11 items-center gap-2 rounded-full bg-[#EAE5DC] px-6 text-xs font-semibold uppercase tracking-[0.16em] text-[#090D12] hover:bg-[#D6C6B0] cursor-pointer"
                >
                  <span className="rms-slide-track">
                    <span className="rms-slide-primary">Talk to RMS</span>
                    <span className="rms-slide-clone" aria-hidden="true">
                      Talk to RMS
                    </span>
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>

                <Link
                  href="/demo"
                  className="inline-flex h-11 items-center gap-2 rounded-full border border-[#EAE5DC]/20 bg-[#151D27] px-5 text-xs font-semibold uppercase tracking-[0.16em] text-[#EAE5DC] hover:border-[#83B8B0]"
                >
                  <Play className="h-3.5 w-3.5 text-[#83B8B0]" />
                  Explore Live Platform
                </Link>
              </div>
            </EditorialReveal>
          </div>

          <div className="lg:col-span-7">
            <DeviceFrame
              src={section?.mediaUrl || "/screenshots/owner-dashboard.png"}
              alt={section?.mediaAlt || "RMS Owner Command Center"}
              variant="desktop"
            />
          </div>
        </div>

        <div className="mt-20 grid grid-cols-1 gap-6 md:grid-cols-2">
          {PILLARS.map((pillar) => (
            <EditorialReveal
              key={pillar.code}
              className="rounded-3xl border border-[#EAE5DC]/12 bg-[#151D27]/65 p-7 sm:p-8"
            >
              <span className="font-mono text-xs uppercase tracking-[0.22em] text-[#83B8B0]">
                {pillar.code}
              </span>
              <h3 className="mt-3 font-serif text-3xl text-[#EAE5DC]">
                {pillar.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#A8B8C8]">
                {pillar.body}
              </p>
            </EditorialReveal>
          ))}
        </div>
      </div>
    </div>
  );
}
