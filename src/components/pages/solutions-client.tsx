"use client";

import React, { useEffect } from "react";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import type { BusinessType } from "@prisma/client";
import { trackAnalyticsEvent } from "@/lib/analytics";
import { EditorialReveal, SectionEyebrow } from "@/components/ui/editorial";
import { DeviceFrame } from "@/components/ui/device-frame";
import { useContactModal } from "@/components/contact/contact-context";
import type { ResolvedSection } from "@/lib/cms";

const SOLUTIONS_DETAILS: Array<{
  slug: string;
  number: string;
  title: string;
  headline: string;
  description: string;
  businessType: BusinessType;
  planSlug: string;
  planName: string;
  highlights: Array<{ label: string; detail: string }>;
  visualType: "photo" | "phone" | "tablet" | "desktop";
  image: string;
  alt: string;
}> = [
  {
    slug: "food-trucks",
    number: "01",
    title: "Food Trucks",
    headline: "Built for mobile speed, zero counter friction, and lean teams.",
    description:
      "Mobile kitchens thrive when ordering, queue visibility, and daily cash/UPI settlement run seamlessly from a phone and compact kitchen display — without bulky POS hardware.",
    businessType: "FOOD_TRUCK",
    planSlug: "starter",
    planName: "Starter",
    highlights: [
      { label: "Walk-Up QR Menus", detail: "Guests scan at the window and submit verified orders directly." },
      { label: "Centralized Order Queue", detail: "Combine walk-up, QR, and pickup orders without losing tickets." },
      { label: "Lean Billing & UPI", detail: "Fast itemized invoices and end-of-shift sales visibility." },
      { label: "Compact Kitchen Display", detail: "Clear ticket prep timers even inside tight truck kitchens." },
    ],
    visualType: "phone",
    image: "/screenshots/qr-ordering-mobile.png",
    alt: "RMS Mobile QR ordering interface for lean counter & food truck service",
  },
  {
    slug: "cafes",
    number: "02",
    title: "Cafés",
    headline: "Elevate guest flow from morning espresso rush to afternoon regulars.",
    description:
      "Cafés balance fast beverage turnarounds with lingering dine-in guests. RMS aligns barista/kitchen station routing, QR table service, inventory par levels, and repeat guest retention.",
    businessType: "CAFE",
    planSlug: "starter",
    planName: "Starter",
    highlights: [
      { label: "Barista & Bakery Routing", detail: "Coffee tickets hit the Beverage station while pastries route separately." },
      { label: "Table QR & Direct Web", detail: "Zero-app table ordering and commission-free neighbourhood pickup." },
      { label: "Customer Retention", detail: "Track repeat regulars and launch targeted slow-day broadcasts." },
      { label: "Ingredient Par Alerts", detail: "Monitor milk, beans, and syrups automatically via recipe BOMs." },
    ],
    visualType: "desktop",
    image: "/screenshots/guest-storefront-desktop.png",
    alt: "RMS Direct Cafe Storefront for Brew & Crumb Cafe",
  },
  {
    slug: "restaurants",
    number: "03",
    title: "Restaurants",
    headline: "Complete floor, kitchen, inventory, and guest orchestration.",
    description:
      "Unite host reception, waiter mobile handhelds, multi-station KDS, split/partial billing, WhatsApp reservation concierge, and owner Morning Briefs in one connected system.",
    businessType: "RESTAURANT",
    planSlug: "pro",
    planName: "Pro",
    highlights: [
      { label: "Waiter Mobile PWA", detail: "Take orders tableside with split/transfer/merge and offline draft support." },
      { label: "WhatsApp Reservations", detail: "Automated table holds, pre-arrival pings, and waitlist backfills." },
      { label: "Multi-Station KDS & KOT", detail: "Coordinate Grill, Main Kitchen, Beverage, and Dessert seamlessly." },
      { label: "Private Review Recovery", detail: "Escalate 1–3★ guest notes privately before public friction." },
    ],
    visualType: "photo",
    image: "/images/interior-dining.png",
    alt: "Warm contemporary full-service restaurant dining room",
  },
  {
    slug: "established-brands",
    number: "04",
    title: "Established & Premium Restaurant Brands",
    headline: "Tailored operating intelligence with dedicated infrastructure.",
    description:
      "Multi-outlet groups and flagship hospitality brands require bespoke operational governance, isolated infrastructure, custom ERP/aggregator adapters, and hands-on deployment engineering.",
    businessType: "RESTAURANT_CHAIN",
    planSlug: "custom",
    planName: "Custom",
    highlights: [
      { label: "Separate Infrastructure", detail: "Dedicated database & isolated cloud environments scoped for scale." },
      { label: "Multi-Outlet Management", detail: "Branch-by-branch tenant isolation with centralized executive switching." },
      { label: "Custom Workflows & Integrations", detail: "Bespoke webhooks, ERP reporting, and brand-specific guest journeys." },
      { label: "Dedicated Onboarding & Priority Support", detail: "Guided rollout led directly by the RMS engineering & advisory team." },
    ],
    visualType: "desktop",
    image: "/screenshots/super-admin.png",
    alt: "RMS Multi-Outlet Operator Console",
  },
];

export function SolutionsClient({ header }: { header?: ResolvedSection }) {
  const { openContact } = useContactModal();

  useEffect(() => {
    trackAnalyticsEvent({
      event: "solution_page_visit",
      source: "SOLUTIONS",
    });
  }, []);

  return (
    <div className="bg-[#090D12] pt-32 pb-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="max-w-4xl border-b border-[#EAE5DC]/10 pb-12">
          <SectionEyebrow>{header?.eyebrow || "Tailored By Format"}</SectionEyebrow>
          <h1 className="mt-4 font-serif text-4xl leading-[0.96] tracking-tight text-[#EAE5DC] sm:text-6xl lg:text-7xl">
            {header?.headline ||
              "BUILT FOR LEAN TRUCKS, NEIGHBOURHOOD CAFÉS, AND MULTI-OUTLET BRANDS."}
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#A8B8C8] sm:text-lg">
            {header?.subheadline ||
              "Every food business runs with its own rhythm. RMS configures the right workflow depth for your format through direct consultation."}
          </p>
        </div>

        <div className="mt-16 space-y-24">
          {SOLUTIONS_DETAILS.map((sol, idx) => (
            <EditorialReveal key={sol.slug}>
              <section
                id={sol.slug}
                className="grid grid-cols-1 items-center gap-10 rounded-3xl border border-[#EAE5DC]/12 bg-[#151D27]/70 p-6 sm:p-10 lg:grid-cols-12 lg:gap-14"
              >
                <div
                  className={`space-y-6 lg:col-span-6 ${
                    idx % 2 === 1 ? "lg:order-2" : "lg:order-1"
                  }`}
                >
                  <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#83B8B0]">
                    Solution {sol.number} · {sol.title}
                  </p>
                  <h2 className="font-serif text-3xl leading-[1.02] text-[#EAE5DC] sm:text-4xl lg:text-5xl">
                    {sol.headline}
                  </h2>
                  <p className="text-sm sm:text-base leading-relaxed text-[#A8B8C8]">
                    {sol.description}
                  </p>

                  <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-2">
                    {sol.highlights.map((h) => (
                      <div
                        key={h.label}
                        className="rounded-2xl border border-[#EAE5DC]/10 bg-[#090D12]/80 p-4"
                      >
                        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#D6C6B0]">
                          {h.label}
                        </p>
                        <p className="mt-1.5 text-xs leading-relaxed text-[#A8B8C8]">
                          {h.detail}
                        </p>
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      openContact({
                        source: "SOLUTIONS",
                        enquiryType: "SOLUTION",
                        businessType: sol.businessType,
                        planSlug: sol.planSlug,
                        planName: sol.planName,
                        contextSummary: `Solution enquiry: ${sol.title}`,
                      })
                    }
                    className="rms-slide-btn inline-flex h-12 items-center gap-2 rounded-full bg-[#EAE5DC] px-6 text-xs font-semibold uppercase tracking-[0.16em] text-[#090D12] hover:bg-[#D6C6B0] cursor-pointer"
                  >
                    <span className="rms-slide-track">
                      <span className="rms-slide-primary">
                        Contact RMS for {sol.title}
                      </span>
                      <span className="rms-slide-clone" aria-hidden="true">
                        Contact RMS for {sol.title}
                      </span>
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div
                  className={`lg:col-span-6 ${
                    idx % 2 === 1 ? "lg:order-1" : "lg:order-2"
                  }`}
                >
                  {sol.visualType === "photo" ? (
                    <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-[#EAE5DC]/12 bg-[#090D12]">
                      <Image
                        src={sol.image}
                        alt={sol.alt}
                        fill
                        sizes="(max-width: 1024px) 100vw, 560px"
                        className="object-cover object-center"
                      />
                    </div>
                  ) : (
                    <DeviceFrame
                      src={sol.image}
                      alt={sol.alt}
                      variant={sol.visualType === "phone" ? "phone" : "desktop"}
                    />
                  )}
                </div>
              </section>
            </EditorialReveal>
          ))}
        </div>
      </div>
    </div>
  );
}
