"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, PhoneCall } from "lucide-react";
import { AvailabilityBadge, EditorialReveal, SectionEyebrow } from "@/components/ui/editorial";
import { DeviceFrame } from "@/components/ui/device-frame";
import { useContactModal } from "@/components/contact/contact-context";

const PLATFORM_SHOWCASES = [
  {
    id: "owner-dashboard",
    number: "01",
    name: "Owner Dashboard",
    headline: "Morning Brief & executive control before service opens.",
    description:
      "Tracks covers booked against 4-week rolling usuals, total channel revenue splits, AI Autopilot module health, and one-tap approvals for purchase orders, promos, and private feedback.",
    status: "LIVE" as const,
    image: "/screenshots/owner-dashboard.png",
    variant: "desktop" as const,
    alt: "RMS Owner Dashboard Morning Brief",
  },
  {
    id: "manager-dashboard",
    number: "02",
    name: "Manager Dashboard",
    headline: "Real-time floor, attendance, and kitchen oversight.",
    description:
      "Permission-scoped Operations Desk giving floor managers live order queues, occupancy ratios, staff clock-ins, low-stock flags, and private guest escalations.",
    status: "LIVE" as const,
    image: "/screenshots/manager-desk.png",
    variant: "desktop" as const,
    alt: "RMS Manager Operations Desk",
  },
  {
    id: "waiter-app",
    number: "03",
    name: "Waiter Mobile Application",
    headline: "Installable floor POS built for peak-hour speed.",
    description:
      "Smartphone-first PWA with interactive floor grid, table-linked ordering, item split/transfer/merge/void controls, ready alerts, bill requests, and offline local draft queueing.",
    status: "LIVE" as const,
    image: "/screenshots/waiter-pos-mobile.png",
    variant: "phone" as const,
    alt: "RMS Waiter Mobile PWA application",
  },
  {
    id: "kds-and-kot",
    number: "04 / 05",
    name: "Kitchen Display System & Digital KOT",
    headline: "Station-routed clarity from bar to hot line.",
    description:
      "Automatically splits multi-item orders across Main Kitchen, Beverage, Dessert, Grill, and Bakery stations with priority flags, timers, duplicate-print protection, and thermal ESC/POS KOT printing.",
    status: "LIVE" as const,
    image: "/screenshots/kds-kitchen.png",
    variant: "tablet" as const,
    alt: "RMS Station-Routed Kitchen Display System and Digital KOT",
  },
  {
    id: "pos-billing",
    number: "06",
    name: "POS & Billing",
    headline: "Tax-accurate checkout & Cash Drawer Z-reports.",
    description:
      "Computes GST/CGST/SGST/VAT and service charges, supports split Cash/UPI/Card tenders, enforces permission-gated refunds, prints thermal receipts, and closes daily drawer variance.",
    status: "LIVE" as const,
    image: "/screenshots/billing-pos.png",
    variant: "desktop" as const,
    alt: "RMS POS Billing & Cash Reconciliation",
  },
  {
    id: "qr-ordering",
    number: "07",
    name: "Customer QR Ordering",
    headline: "HMAC-signed table QR menus with live tracking.",
    description:
      "Guests scan verified table stickers to browse categories, customize modifiers, optionally trigger staff approval gates, and watch item-level kitchen progress with zero app downloads.",
    status: "LIVE" as const,
    image: "/screenshots/qr-ordering-mobile.png",
    variant: "phone" as const,
    alt: "RMS Customer QR Ordering mobile menu",
  },
  {
    id: "inventory",
    number: "08",
    name: "Inventory Management",
    headline: "Recipe-linked BOM deduction & automated draft POs.",
    description:
      "Connects every sold dish to exact ingredient consumption, updates live par percentages, and automatically groups low-stock breaches into supplier-ready Purchase Order drafts.",
    status: "LIVE" as const,
    image: "/screenshots/inventory-bom.png",
    variant: "desktop" as const,
    alt: "RMS Recipe BOM Inventory & Purchase Orders",
  },
  {
    id: "whatsapp-ordering",
    number: "09",
    name: "WhatsApp Ordering & Concierge",
    headline: "24/7 conversational bookings & waitlist cascade.",
    description:
      "Natural-language reservation parser checks floor capacity, holds best-fit tables, adds overflow to priority waitlists, and connects to Meta WhatsApp Cloud API or Interactive Sandbox.",
    status: "BETA" as const,
    image: "/screenshots/reservations-whatsapp.png",
    variant: "desktop" as const,
    alt: "RMS WhatsApp Reservations & Floor Plan",
  },
  {
    id: "business-analytics",
    number: "10",
    name: "Business Analytics",
    headline: "Cover forecasting, channel splits & guest segment CRM.",
    description:
      "Surfaces historical daypart cover dips, top revenue channels, guest lifetime spend, and multi-outlet operational telemetry across every branch.",
    status: "LIVE" as const,
    image: "/screenshots/promos-retention.png",
    variant: "desktop" as const,
    alt: "RMS Business Analytics and Cover Forecasting",
  },
  {
    id: "ai-voice-receptionist",
    number: "11",
    name: "AI Voice Receptionist",
    headline: "Voice call orchestration engineered for peak hours.",
    description:
      "Designed to connect telephony providers (Twilio, Vapi, or LiveKit) with RMS reservation availability and advance preorder confirmation queues so incoming guest calls are captured without interrupting floor service.",
    status: "UPCOMING" as const,
    image: null,
    variant: "desktop" as const,
    alt: "RMS AI Voice Receptionist architecture",
  },
];

export function PlatformShowcase() {
  const { openContact } = useContactModal();
  const [selectedId, setSelectedId] = useState(PLATFORM_SHOWCASES[0].id);

  return (
    <section
      id="platform"
      className="relative border-t border-[#EAE5DC]/10 bg-[#090D12] py-20 sm:py-28 lg:py-36"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-6 border-b border-[#EAE5DC]/10 pb-10 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <SectionEyebrow>03 · The Platform</SectionEyebrow>
            <h2 className="mt-4 font-serif text-4xl leading-[0.98] tracking-tight text-[#EAE5DC] sm:text-5xl lg:text-6xl">
              ELEVEN MODULES. ONE SYSTEM OF RECORD.
            </h2>
          </div>
          <Link
            href="/features"
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#D6C6B0] hover:text-[#EAE5DC]"
          >
            Inspect Full Capability Index
            <ArrowUpRight className="h-4 w-4 text-[#83B8B0]" />
          </Link>
        </div>

        {/* Quick Jump Editorial Pills */}
        <div className="mt-8 flex flex-wrap gap-2">
          {PLATFORM_SHOWCASES.map((mod) => {
            const active = selectedId === mod.id;
            return (
              <a
                key={mod.id}
                href={`#module-${mod.id}`}
                onClick={() => setSelectedId(mod.id)}
                className={`rounded-full border px-3.5 py-1.5 font-mono text-[11px] transition-colors ${
                  active
                    ? "border-[#83B8B0] bg-[#202B37] text-[#EAE5DC]"
                    : "border-[#EAE5DC]/12 bg-[#151D27]/50 text-[#A8B8C8] hover:border-[#EAE5DC]/30 hover:text-[#EAE5DC]"
                }`}
              >
                {mod.number} · {mod.name}
              </a>
            );
          })}
        </div>

        {/* Alternating Editorial Showcases */}
        <div className="mt-14 space-y-20 lg:space-y-28">
          {PLATFORM_SHOWCASES.map((item, idx) => {
            const reversed = idx % 2 === 1;
            return (
              <EditorialReveal
                key={item.id}
                className="scroll-mt-28"
              >
                <div
                  id={`module-${item.id}`}
                  className="grid grid-cols-1 items-center gap-10 border-t border-[#EAE5DC]/10 pt-12 lg:grid-cols-12 lg:gap-14"
                >
                  <div
                    className={`space-y-5 lg:col-span-5 ${
                      reversed ? "lg:order-2" : "lg:order-1"
                    }`}
                  >
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="font-mono text-xs uppercase tracking-[0.22em] text-[#D6C6B0]">
                        {item.number} / {item.name}
                      </span>
                      <AvailabilityBadge status={item.status} />
                    </div>

                    <h3 className="font-serif text-3xl leading-[1.04] tracking-tight text-[#EAE5DC] sm:text-4xl">
                      {item.headline}
                    </h3>

                    <p className="text-sm sm:text-base leading-relaxed text-[#A8B8C8]">
                      {item.description}
                    </p>

                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={() =>
                          openContact({
                            source: "HOMEPAGE",
                            enquiryType: "FEATURE",
                            features: [item.name],
                            contextSummary: `Platform showcase enquiry: ${item.name}`,
                          })
                        }
                        className="inline-flex max-w-full items-center gap-2 rounded-full border border-[#EAE5DC]/20 bg-[#151D27] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#EAE5DC] transition-colors hover:border-[#83B8B0] hover:bg-[#202B37] cursor-pointer"
                      >
                        Talk to RMS
                        <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#83B8B0]" />
                      </button>
                    </div>
                  </div>

                  <div
                    className={`lg:col-span-7 ${
                      reversed ? "lg:order-1" : "lg:order-2"
                    }`}
                  >
                    {item.image ? (
                      <DeviceFrame
                        src={item.image}
                        alt={item.alt}
                        variant={item.variant}
                      />
                    ) : (
                      /* Transparent Architectural Frame for AI Voice Receptionist (never invent fake screenshots!) */
                      <div className="rounded-3xl border border-[#EAE5DC]/15 bg-[#151D27] p-8 sm:p-10">
                        <div className="flex items-center justify-between border-b border-[#EAE5DC]/10 pb-5">
                          <div className="flex items-center gap-3">
                            <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[#83B8B0]/40 bg-[#83B8B0]/10 text-[#83B8B0]">
                              <PhoneCall className="h-4 w-4" />
                            </span>
                            <div>
                              <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#EAE5DC]">
                                Voice Receptionist Blueprint
                              </p>
                              <p className="text-xs text-[#A8B8C8]">
                                Telephony Integration · Configured Per Deployment
                              </p>
                            </div>
                          </div>
                          <AvailabilityBadge status="UPCOMING" />
                        </div>

                        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
                          {[
                            {
                              step: "Inbound Call",
                              text: "Connects Twilio, Vapi, or LiveKit voice transport to venue hours & FAQs.",
                            },
                            {
                              step: "Intent & Preorder",
                              text: "Captures guest details, party size, and advance preorder requests safely.",
                            },
                            {
                              step: "Staff Confirmation",
                              text: "Logs request inside RMS host & order confirmation queues for approval.",
                            },
                          ].map((node) => (
                            <div
                              key={node.step}
                              className="rounded-2xl border border-[#EAE5DC]/10 bg-[#090D12]/80 p-4"
                            >
                              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#D6C6B0]">
                                {node.step}
                              </p>
                              <p className="mt-2 text-xs leading-relaxed text-[#A8B8C8]">
                                {node.text}
                              </p>
                            </div>
                          ))}
                        </div>
                        <p className="mt-5 font-mono text-[11px] text-[#A8B8C8]/75">
                          Note: Live telephony requires external carrier/voice provider setup scoped with RMS.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </EditorialReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
