"use client";

import React, { useState } from "react";
import { ArrowUpRight, ExternalLink, Play } from "lucide-react";
import { trackAnalyticsEvent } from "@/lib/analytics";
import { EditorialReveal, SectionEyebrow } from "@/components/ui/editorial";
import { DeviceFrame } from "@/components/ui/device-frame";
import { useContactModal } from "@/components/contact/contact-context";
import type { ResolvedSection } from "@/lib/cms";

const DEMO_WORKSPACES = [
  {
    id: "owner",
    role: "Owner",
    title: "Owner Command Center & Morning Brief",
    description:
      "Inspect covers vs. historical usuals, live channel revenue splits, module health, and one-tap approvals.",
    image: "/screenshots/owner-dashboard.png",
    variant: "desktop" as const,
  },
  {
    id: "manager",
    role: "Manager",
    title: "Manager Operations Desk",
    description:
      "Track live floor occupancy, active kitchen orders, staff attendance, low-stock warnings, and private guest escalations.",
    image: "/screenshots/manager-desk.png",
    variant: "desktop" as const,
  },
  {
    id: "waiter",
    role: "Waiter PWA",
    title: "Waiter Mobile POS",
    description:
      "Smartphone floor grid, table-linked order intake, item modifications, ready alerts, and bill requests.",
    image: "/screenshots/waiter-pos-mobile.png",
    variant: "phone" as const,
  },
  {
    id: "kds",
    role: "Kitchen Staff",
    title: "Station-Routed Kitchen Display & KOT",
    description:
      "Dedicated prep screens per station (Main Kitchen, Beverage, Dessert, Grill, Bakery) with priority & thermal KOT printing.",
    image: "/screenshots/kds-kitchen.png",
    variant: "tablet" as const,
  },
  {
    id: "billing",
    role: "Cashier / Billing",
    title: "POS Billing & Cash Reconciliation",
    description:
      "GST/VAT tax computation, split Cash/UPI/Card settlement, refund permissions, and Z-report drawer closing.",
    image: "/screenshots/billing-pos.png",
    variant: "desktop" as const,
  },
  {
    id: "qr",
    role: "Guest QR",
    title: "HMAC-Signed Table QR Ordering",
    description:
      "Zero-app guest dining storefront with item modifiers and real-time order progress tracking.",
    image: "/screenshots/qr-ordering-mobile.png",
    variant: "phone" as const,
  },
  {
    id: "inventory",
    role: "Inventory",
    title: "Recipe BOM & Supplier Purchase Orders",
    description:
      "Automatic ingredient stock deduction based on recorded sales with threshold-triggered draft POs.",
    image: "/screenshots/inventory-bom.png",
    variant: "desktop" as const,
  },
  {
    id: "whatsapp",
    role: "Host & AI Concierge",
    title: "24/7 WhatsApp Reservations & Floor Plan",
    description:
      "Automated WhatsApp booking parser, table holding, waitlist backfill, and human takeover controls.",
    image: "/screenshots/reservations-whatsapp.png",
    variant: "desktop" as const,
  },
];

export function DemoClient({ section }: { section?: ResolvedSection }) {
  const { company, openContact } = useContactModal();
  const [activeId, setActiveId] = useState(DEMO_WORKSPACES[0].id);
  const current = DEMO_WORKSPACES.find((w) => w.id === activeId) ?? DEMO_WORKSPACES[0];

  const liveDemoUrl = company.liveDemoUrl?.trim();

  return (
    <div className="bg-[#090D12] pt-32 pb-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid grid-cols-1 gap-10 border-b border-[#EAE5DC]/10 pb-14 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <SectionEyebrow>{section?.eyebrow || "Platform Walkthrough"}</SectionEyebrow>
            <h1 className="mt-4 font-serif text-4xl leading-[0.96] tracking-tight text-[#EAE5DC] sm:text-6xl lg:text-7xl">
              {section?.headline || "EXPERIENCE RMS ACROSS EVERY ROLE."}
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#A8B8C8] sm:text-lg">
              {section?.subheadline ||
                "Explore genuine screens from the deployed RMS platform or submit a demo enquiry so our team can arrange a tailored live walkthrough for your business."}
            </p>
          </div>

          <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
            <button
              type="button"
              onClick={() =>
                openContact({
                  source: "DEMO",
                  enquiryType: "PRODUCT_DEMO",
                  contextSummary: "Product demonstration request (manual arrangement)",
                  heading: "Request a Personalized RMS Demo",
                  subheading:
                    "Share your restaurant details below. Our team arranges live walkthroughs personally — no automated calendar slots.",
                })
              }
              className="rms-slide-btn inline-flex h-12 items-center gap-2 rounded-full bg-[#EAE5DC] px-6 text-xs font-semibold uppercase tracking-[0.16em] text-[#090D12] hover:bg-[#D6C6B0] cursor-pointer"
            >
              <span className="rms-slide-track">
                <span className="rms-slide-primary">Request Personalized Demo</span>
                <span className="rms-slide-clone" aria-hidden="true">
                  Request Personalized Demo
                </span>
              </span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>

            {liveDemoUrl && (
              <a
                href={liveDemoUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackAnalyticsEvent({
                    event: "live_demo_click",
                    source: "DEMO",
                    label: liveDemoUrl,
                  })
                }
                className="inline-flex h-12 items-center gap-2 rounded-full border border-[#EAE5DC]/25 bg-[#151D27] px-5 text-xs font-semibold uppercase tracking-[0.16em] text-[#EAE5DC] hover:border-[#83B8B0]"
              >
                <Play className="h-3.5 w-3.5 text-[#83B8B0]" />
                Open Deployed Product
                <ExternalLink className="h-3.5 w-3.5 text-[#A8B8C8]" />
              </a>
            )}
          </div>
        </div>

        {/* Manual Demo Process Clarification */}
        <div className="mt-10 grid grid-cols-1 gap-4 rounded-2xl border border-[#83B8B0]/25 bg-[#151D27]/70 p-6 sm:grid-cols-3">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#83B8B0]">
              Step 01 · Enquiry
            </p>
            <p className="mt-1.5 text-sm text-[#EAE5DC]">
              Tell us about your outlets, service format, and workflows of interest.
            </p>
          </div>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#83B8B0]">
              Step 02 · Discovery Call
            </p>
            <p className="mt-1.5 text-sm text-[#EAE5DC]">
              An RMS specialist reaches out personally via your preferred channel.
            </p>
          </div>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#83B8B0]">
              Step 03 · Tailored Walkthrough
            </p>
            <p className="mt-1.5 text-sm text-[#EAE5DC]">
              Our team manually arranges a focused walkthrough mapped to your operations.
            </p>
          </div>
        </div>

        {/* Interactive Genuine Screenshot Explorer */}
        <section className="mt-14">
          <div className="flex flex-wrap gap-2">
            {DEMO_WORKSPACES.map((w) => {
              const active = w.id === current.id;
              return (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => setActiveId(w.id)}
                  className={`rounded-full border px-4 py-2 font-mono text-[11px] uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                    active
                      ? "border-[#83B8B0] bg-[#202B37] text-[#EAE5DC]"
                      : "border-[#EAE5DC]/12 bg-[#151D27]/60 text-[#A8B8C8] hover:text-[#EAE5DC]"
                  }`}
                >
                  {w.role}
                </button>
              );
            })}
          </div>

          <EditorialReveal className="mt-6 rounded-3xl border border-[#EAE5DC]/12 bg-[#151D27]/65 p-6 sm:p-10">
            <div className="mb-8 flex flex-col justify-between gap-4 border-b border-[#EAE5DC]/10 pb-6 md:flex-row md:items-end">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#83B8B0]">
                  Role Workspace · {current.role}
                </p>
                <h2 className="mt-1.5 font-serif text-3xl text-[#EAE5DC] sm:text-4xl">
                  {current.title}
                </h2>
              </div>
              <p className="max-w-lg text-sm leading-relaxed text-[#A8B8C8]">
                {current.description}
              </p>
            </div>

            <div className="flex justify-center">
              <DeviceFrame
                src={current.image}
                alt={current.title}
                variant={current.variant}
                className={
                  current.variant === "phone"
                    ? "max-w-[310px]"
                    : current.variant === "tablet"
                      ? "max-w-4xl"
                      : "max-w-5xl"
                }
              />
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#EAE5DC]/10 pt-6">
              <p className="text-xs text-[#A8B8C8]">
                Want to walk through {current.role} workflows with your own menu & floor plan?
              </p>
              <button
                type="button"
                onClick={() =>
                  openContact({
                    source: "DEMO",
                    enquiryType: "PRODUCT_DEMO",
                    contextSummary: `Demo request focused on ${current.title}`,
                    heading: "Arrange a Guided RMS Walkthrough",
                  })
                }
                className="inline-flex items-center gap-2 rounded-full bg-[#EAE5DC] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#090D12] hover:bg-[#D6C6B0] cursor-pointer"
              >
                Contact RMS
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </EditorialReveal>
        </section>
      </div>
    </div>
  );
}
