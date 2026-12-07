"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { BusinessType } from "@prisma/client";
import { EditorialReveal, SectionEyebrow } from "@/components/ui/editorial";
import { DeviceFrame } from "@/components/ui/device-frame";
import { useContactModal } from "@/components/contact/contact-context";

const SEGMENTS: Array<{
  id: string;
  eyebrow: string;
  title: string;
  headline: string;
  description: string;
  businessType: BusinessType;
  bullets: string[];
  visualType: "photo" | "desktop" | "phone" | "tablet";
  image: string;
  alt: string;
}> = [
  {
    id: "restaurants",
    eyebrow: "Segment 01 · Full-Service",
    title: "Restaurants",
    headline: "More control over every service.",
    description:
      "Coordinate dining room tables, waiter handhelds, multi-station kitchen tickets, split billing, and BOM stock from one system.",
    businessType: "RESTAURANT",
    bullets: [
      "Unified dine-in, QR & aggregator orders",
      "Waiter mobile PWA workflows",
      "Station-routed KDS & KOT coordination",
      "GST/VAT billing & drawer reconciliation",
      "Recipe-linked inventory intelligence",
      "Guest CRM & executive analytics",
    ],
    visualType: "photo",
    image: "/images/interior-dining.png",
    alt: "Contemporary evening dining floor inside a full-service restaurant",
  },
  {
    id: "cafes",
    eyebrow: "Segment 02 · High-Turnover Hospitality",
    title: "Cafés",
    headline: "Create smoother customer experiences.",
    description:
      "Eliminate counter bottlenecks with table QR menus, quick barista ticket routing, repeat guest profiles, and low-friction billing.",
    businessType: "CAFE",
    bullets: [
      "Instant QR menu & table ordering",
      "Direct web pickup storefront",
      "Repeat guest & VIP tracking",
      "Demand-dip win-back broadcasts",
      "Clean counter POS & UPI billing",
      "Coffee & dairy par-level stock alerts",
    ],
    visualType: "phone",
    image: "/screenshots/qr-ordering-mobile.png",
    alt: "RMS Café QR menu and ordering storefront",
  },
  {
    id: "food-trucks",
    eyebrow: "Segment 03 · Mobile & Lean Kitchens",
    title: "Food Trucks",
    headline: "Run leaner operations, wherever business takes you.",
    description:
      "Run lean mobile service with smartphone ordering, scannable queue QR menus, clear KDS ticket prep, and transparent daily sales.",
    businessType: "FOOD_TRUCK",
    bullets: [
      "Walk-up QR menus without printed flyers",
      "Fast smartphone order intake",
      "Centralized queue visibility",
      "Instant Cash & UPI billing",
      "Compact kitchen display workflow",
      "Clear end-of-day sales insight",
    ],
    visualType: "tablet",
    image: "/screenshots/kds-kitchen.png",
    alt: "RMS Compact Kitchen Display and Queue",
  },
];

export function SolutionsSection() {
  const { openContact } = useContactModal();

  return (
    <section
      id="solutions"
      className="relative border-t border-[#EAE5DC]/10 bg-[#090D12] py-20 sm:py-28 lg:py-36"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-6 border-b border-[#EAE5DC]/10 pb-10 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <SectionEyebrow>05 · Solutions For Food Businesses</SectionEyebrow>
            <h2 className="mt-4 font-serif text-4xl leading-[0.98] tracking-tight text-[#EAE5DC] sm:text-5xl lg:text-6xl">
              CALIBRATED TO HOW YOUR GUESTS DINE.
            </h2>
          </div>
          <Link
            href="/solutions"
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#D6C6B0] hover:text-[#EAE5DC]"
          >
            Explore All Format Solutions
            <ArrowUpRight className="h-4 w-4 text-[#83B8B0]" />
          </Link>
        </div>

        {/* Distinct Editorial Compositions per Segment */}
        <div className="mt-16 space-y-20">
          {SEGMENTS.map((seg, idx) => (
            <EditorialReveal key={seg.id}>
              <div className="grid grid-cols-1 items-center gap-10 rounded-3xl border border-[#EAE5DC]/12 bg-[#151D27]/65 p-6 sm:p-10 lg:grid-cols-12 lg:gap-12">
                <div
                  className={`space-y-6 lg:col-span-6 ${
                    idx % 2 === 1 ? "lg:order-2" : "lg:order-1"
                  }`}
                >
                  <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#83B8B0]">
                    {seg.eyebrow} · {seg.title}
                  </p>
                  <h3 className="font-serif text-3xl leading-[1.03] text-[#EAE5DC] sm:text-4xl lg:text-5xl">
                    {seg.headline}
                  </h3>
                  <p className="text-sm sm:text-base leading-relaxed text-[#A8B8C8]">
                    {seg.description}
                  </p>

                  <ul className="grid grid-cols-1 gap-2.5 pt-1 sm:grid-cols-2">
                    {seg.bullets.map((b) => (
                      <li
                        key={b}
                        className="flex items-start gap-2 text-xs leading-relaxed text-[#EAE5DC]/90"
                      >
                        <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D6C6B0]" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() =>
                        openContact({
                          source: "HOMEPAGE",
                          enquiryType: "SOLUTION",
                          businessType: seg.businessType,
                          contextSummary: `${seg.title} solution enquiry`,
                        })
                      }
                      className="rms-slide-btn inline-flex h-11 items-center gap-2 rounded-full bg-[#EAE5DC] px-6 text-xs font-semibold uppercase tracking-[0.16em] text-[#090D12] hover:bg-[#D6C6B0] cursor-pointer"
                    >
                      <span className="rms-slide-track">
                        <span className="rms-slide-primary">
                          Discuss {seg.title} Setup
                        </span>
                        <span className="rms-slide-clone" aria-hidden="true">
                          Discuss {seg.title} Setup
                        </span>
                      </span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div
                  className={`lg:col-span-6 ${
                    idx % 2 === 1 ? "lg:order-1" : "lg:order-2"
                  }`}
                >
                  {seg.visualType === "photo" ? (
                    <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-[#EAE5DC]/12 bg-[#090D12]">
                      <Image
                        src={seg.image}
                        alt={seg.alt}
                        fill
                        sizes="(max-width: 1024px) 100vw, 560px"
                        className="object-cover object-center brightness-90"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#090D12]/80 via-transparent to-transparent" />
                      <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
                        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#D6C6B0]">
                          Full Dining Floor Control
                        </span>
                      </div>
                    </div>
                  ) : seg.visualType === "phone" ? (
                    <DeviceFrame
                      src={seg.image}
                      alt={seg.alt}
                      variant="phone"
                    />
                  ) : (
                    <DeviceFrame
                      src={seg.image}
                      alt={seg.alt}
                      variant="tablet"
                    />
                  )}
                </div>
              </div>
            </EditorialReveal>
          ))}
        </div>

        {/* Custom Established Brands & Chains Banner */}
        <EditorialReveal delay={0.1} className="mt-16">
          <div className="grid grid-cols-1 items-center gap-8 rounded-3xl border border-[#D6C6B0]/25 bg-gradient-to-br from-[#151D27] via-[#151D27] to-[#202B37] p-7 sm:p-10 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-6">
              <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#D6C6B0]">
                Custom Enterprise · Multi-Outlet Brands & Chains
              </p>
              <h3 className="font-serif text-3xl text-[#EAE5DC] sm:text-4xl">
                An operating system tailored to established hospitality groups.
              </h3>
              <p className="text-sm leading-relaxed text-[#A8B8C8]">
                Deploy isolated single-tenant infrastructure, multi-branch rollups, custom integrations, bespoke workflows, and dedicated personal onboarding scoped directly with RMS engineering.
              </p>
              <button
                type="button"
                onClick={() =>
                  openContact({
                    source: "HOMEPAGE",
                    enquiryType: "SOLUTION",
                    planSlug: "custom",
                    planName: "Custom",
                    businessType: "RESTAURANT_CHAIN",
                    contextSummary: "Custom multi-outlet brand enquiry",
                  })
                }
                className="inline-flex h-11 items-center gap-2 rounded-full border border-[#D6C6B0]/45 bg-[#090D12] px-6 text-xs font-semibold uppercase tracking-[0.16em] text-[#D6C6B0] hover:border-[#EAE5DC] hover:text-[#EAE5DC] cursor-pointer"
              >
                Speak with Enterprise Advisory
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="lg:col-span-6">
              <DeviceFrame
                src="/screenshots/super-admin.png"
                alt="RMS Multi-Outlet Tenant Directory Console"
                variant="desktop"
              />
            </div>
          </div>
        </EditorialReveal>
      </div>
    </section>
  );
}
