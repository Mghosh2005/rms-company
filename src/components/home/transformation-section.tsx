"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight } from "lucide-react";
import { SectionEyebrow } from "@/components/ui/editorial";
import { DeviceFrame } from "@/components/ui/device-frame";
import { useContactModal } from "@/components/contact/contact-context";
import type { ResolvedSection } from "@/lib/cms";

gsap.registerPlugin(ScrollTrigger);

const TRANSFORMATION_STAGES = [
  {
    step: "01",
    node: "CUSTOMER",
    title: "Every guest touchpoint begins inside one memory.",
    summary:
      "Whether dining in, ordering ahead from home, or inquiring about tonight's availability, every interaction maps cleanly to the same venue tenant.",
    image: "/screenshots/guest-storefront-desktop.png",
    imageAlt: "RMS Direct Customer Storefront",
    deviceVariant: "desktop" as const,
  },
  {
    step: "02",
    node: "QR / WHATSAPP / VOICE / WAITER",
    title: "Multi-modal intake without separate tablets or re-typing.",
    summary:
      "Cryptographically signed table QR scans, live WhatsApp concierge booking, smartphone waiter POS, and planned voice receptionist hooks feed a single intake layer.",
    image: "/screenshots/qr-ordering-mobile.png",
    imageAlt: "RMS Table QR Ordering on Mobile",
    deviceVariant: "phone" as const,
  },
  {
    step: "03",
    node: "ORDER MANAGEMENT",
    title: "Unified order orchestration with zero double entry.",
    summary:
      "Dine-in tables, direct web pickup, and webhook delivery orders converge into one chronological queue with immutable status audit trails.",
    image: "/screenshots/unified-orders.png",
    imageAlt: "RMS Unified Orders Queue",
    deviceVariant: "desktop" as const,
  },
  {
    step: "04",
    node: "KITCHEN / KOT / KDS",
    title: "Item-level station routing to every pass.",
    summary:
      "A single order automatically routes food items to Main Kitchen or Grill and drinks to Beverage/Barista, complete with rush tags and duplicate-print KOT protection.",
    image: "/screenshots/kds-kitchen.png",
    imageAlt: "RMS Station-Routed Kitchen Display System",
    deviceVariant: "tablet" as const,
  },
  {
    step: "05",
    node: "BILLING AND PAYMENTS",
    title: "GST/VAT precision, split tenders, and cash reconciliation.",
    summary:
      "Generate itemized tax invoices, settle Cash/UPI/Card splits, enforce permission-gated refunds, and close Z-report registers cleanly.",
    image: "/screenshots/billing-pos.png",
    imageAlt: "RMS POS Billing & Cash Reconciliation",
    deviceVariant: "desktop" as const,
  },
  {
    step: "06",
    node: "INVENTORY INTELLIGENCE",
    title: "Every sold dish reconciles ingredient stock automatically.",
    summary:
      "Recipe Bill-of-Materials deducts raw ingredients per unit sold, detects par-level breaches, and drafts supplier Purchase Orders for one-tap owner approval.",
    image: "/screenshots/inventory-bom.png",
    imageAlt: "RMS Recipe BOM Inventory & Purchase Orders",
    deviceVariant: "desktop" as const,
  },
  {
    step: "07",
    node: "CUSTOMER ENGAGEMENT",
    title: "Post-dining feedback routing and segment-targeted recovery.",
    summary:
      "4–5 star guests are invited to public reviews while 1–3 star feedback escalates privately to the owner with recovery vouchers and win-back promos.",
    image: "/screenshots/reviews-feedback.png",
    imageAlt: "RMS Post-dining Reviews & Private Recovery",
    deviceVariant: "desktop" as const,
  },
  {
    step: "08",
    node: "BUSINESS ANALYTICS",
    title: "Executive clarity delivered every morning at 7:00 AM.",
    summary:
      "Covers vs. historical usuals, channel revenue splits, module health telemetry, and pending approvals converge inside the Owner Morning Brief.",
    image: "/screenshots/owner-dashboard.png",
    imageAlt: "RMS Owner Morning Brief Analytics",
    deviceVariant: "desktop" as const,
  },
];

export function TransformationSection({ section }: { section?: ResolvedSection }) {
  const { openContact } = useContactModal();
  const [activeIndex, setActiveIndex] = useState(0);
  const triggerRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const containerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (prefersReduced || window.innerWidth < 1024) return;

    const ctx = gsap.context(() => {
      triggerRefs.current.forEach((el, idx) => {
        if (!el) return;
        ScrollTrigger.create({
          trigger: el,
          start: "top 58%",
          end: "bottom 42%",
          onEnter: () => setActiveIndex(idx),
          onEnterBack: () => setActiveIndex(idx),
        });
      });
    }, container);

    return () => ctx.revert();
  }, []);

  if (section && !section.isVisible) return null;

  const activeStage = TRANSFORMATION_STAGES[activeIndex] ?? TRANSFORMATION_STAGES[0];

  return (
    <section
      id="transformation"
      ref={containerRef}
      className="relative border-t border-[#EAE5DC]/10 bg-[#151D27] py-20 sm:py-28 lg:py-36"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="max-w-3xl">
          <SectionEyebrow>
            {section?.eyebrow || "02 · The RMS Transformation"}
          </SectionEyebrow>
          <h2 className="mt-4 font-serif text-4xl leading-[0.98] tracking-tight text-[#EAE5DC] sm:text-5xl lg:text-6xl">
            {section?.headline || "ONE CONNECTED INTELLIGENCE."}
          </h2>
          <p className="mt-5 text-base leading-relaxed text-[#A8B8C8]">
            {section?.subheadline ||
              "Scroll or select any operational stage to trace how one guest interaction flows cleanly across floor, kitchen, inventory, and leadership."}
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Interactive Connected Chain */}
          <div className="lg:col-span-5">
            <div className="relative space-y-2 border-l border-[#EAE5DC]/15 pl-5 sm:pl-6">
              {TRANSFORMATION_STAGES.map((stage, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={stage.step}
                    ref={(el) => {
                      triggerRefs.current[idx] = el;
                    }}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className={`group relative block w-full rounded-2xl border px-4 py-4 text-left transition-all duration-300 cursor-pointer ${
                      isActive
                        ? "border-[#83B8B0]/50 bg-[#202B37] shadow-lg"
                        : "border-transparent bg-transparent hover:border-[#EAE5DC]/15 hover:bg-[#090D12]/35"
                    }`}
                  >
                    <span
                      className={`absolute -left-[29px] top-6 h-2.5 w-2.5 rounded-full border transition-colors ${
                        isActive
                          ? "border-[#83B8B0] bg-[#83B8B0] shadow-[0_0_12px_rgba(131,184,176,0.7)]"
                          : "border-[#EAE5DC]/30 bg-[#151D27]"
                      }`}
                    />
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#83B8B0]">
                        Stage {stage.step}
                      </span>
                      {idx < TRANSFORMATION_STAGES.length - 1 && (
                        <span className="font-mono text-[10px] text-[#A8B8C8]/50">
                          ↓
                        </span>
                      )}
                    </div>
                    <p
                      className={`mt-1 font-mono text-xs font-semibold tracking-[0.12em] ${
                        isActive ? "text-[#EAE5DC]" : "text-[#A8B8C8]"
                      }`}
                    >
                      {stage.node}
                    </p>
                    {isActive && (
                      <p className="mt-2 text-xs leading-relaxed text-[#A8B8C8] lg:hidden">
                        {stage.summary}
                      </p>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Sticky Live Product Stage */}
          <div className="lg:col-span-7">
            <div className="lg:sticky lg:top-28 rounded-3xl border border-[#EAE5DC]/14 bg-[#090D12] p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EAE5DC]/10 pb-5">
                <div>
                  <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#83B8B0]">
                    Stage {activeStage.step} · {activeStage.node}
                  </span>
                  <h3 className="mt-1.5 font-serif text-2xl tracking-tight text-[#EAE5DC] sm:text-3xl">
                    {activeStage.title}
                  </h3>
                </div>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-[#A8B8C8]">
                {activeStage.summary}
              </p>

              <div className="mt-6">
                <DeviceFrame
                  src={activeStage.image}
                  alt={activeStage.imageAlt}
                  variant={activeStage.deviceVariant}
                />
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#EAE5DC]/10 pt-5">
                <span className="font-mono text-[11px] text-[#D6C6B0]">
                  Synchronized via PostgreSQL Transactional Outbox
                </span>
                <button
                  type="button"
                  onClick={() =>
                    openContact({
                      source: "HOMEPAGE",
                      enquiryType: "GENERAL",
                      contextSummary: `Connected workflow enquiry: ${activeStage.node}`,
                    })
                  }
                  className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#83B8B0] hover:text-[#EAE5DC] cursor-pointer"
                >
                  Discuss this workflow with RMS
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
