"use client";

import React from "react";
import { ArrowUpRight, Check, Info } from "lucide-react";
import type { AddOnFrequency, FeatureAvailability } from "@prisma/client";
import { AvailabilityBadge, EditorialReveal, SectionEyebrow } from "@/components/ui/editorial";
import { useContactModal } from "@/components/contact/contact-context";

export interface PublicPricingPlanDTO {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  monthlyPriceLabel: string;
  setupFeeLabel: string;
  targetAudience: string;
  badge: string | null;
  ctaLabel: string;
  thirdPartyNote: string | null;
  isFeatured: boolean;
  features: Array<{ id: string; label: string; isIncluded: boolean }>;
}

export interface PublicAddOnDTO {
  id: string;
  slug: string;
  name: string;
  description: string;
  priceLabel: string;
  billingFrequency: AddOnFrequency;
  availabilityStatus: FeatureAvailability;
  planLinks: Array<{ plan: { slug: string; name: string } }>;
}

const FREQUENCY_LABEL: Record<AddOnFrequency, string> = {
  MONTHLY: "Monthly Add-On",
  USAGE_BASED: "Usage-Based",
  ONE_TIME: "One-Time Setup",
  CUSTOM_SCOPE: "Custom Scope",
};

export function PricingClient({
  plans,
  addOns,
}: {
  plans: PublicPricingPlanDTO[];
  addOns: PublicAddOnDTO[];
}) {
  const { openContact } = useContactModal();

  return (
    <div className="bg-[#090D12] pt-32 pb-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="max-w-4xl border-b border-[#EAE5DC]/10 pb-12">
          <SectionEyebrow>Packages & Direct Quotation</SectionEyebrow>
          <h1 className="mt-4 font-serif text-4xl leading-[0.96] tracking-tight text-[#EAE5DC] sm:text-6xl lg:text-7xl">
            TRANSPARENT PACKAGES. PERSONALIZED QUOTATION.
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#A8B8C8] sm:text-lg">
            RMS operates exclusively through direct consultation. Select the tier aligned with your outlet size to begin a tailored conversation with our sales team — no automated checkout or instant billing.
          </p>
        </div>

        {/* 3 Pricing Packages */}
        <div className="mt-14 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {plans.map((plan) => (
            <EditorialReveal
              key={plan.id}
              className={`flex flex-col justify-between rounded-3xl border p-7 sm:p-8 ${
                plan.isFeatured
                  ? "border-[#83B8B0]/55 bg-[#151D27] shadow-[0_25px_70px_-20px_rgba(131,184,176,0.18)]"
                  : "border-[#EAE5DC]/14 bg-[#151D27]/60"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono text-xs uppercase tracking-[0.22em] text-[#83B8B0]">
                    {plan.name}
                  </span>
                  {plan.badge && (
                    <span className="rounded-full border border-[#D6C6B0]/35 bg-[#D6C6B0]/10 px-3 py-0.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[#D6C6B0]">
                      {plan.badge}
                    </span>
                  )}
                </div>

                <p className="mt-4 font-serif text-3xl tracking-tight text-[#EAE5DC] sm:text-4xl">
                  {plan.monthlyPriceLabel}
                </p>
                <p className="mt-1.5 font-mono text-xs text-[#D6C6B0]">
                  Setup fee: {plan.setupFeeLabel}
                </p>

                <p className="mt-4 text-xs uppercase tracking-[0.16em] text-[#A8B8C8]">
                  For {plan.targetAudience}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-[#EAE5DC]/90">
                  &ldquo;{plan.tagline}&rdquo;
                </p>

                <ul className="mt-6 space-y-2.5 border-t border-[#EAE5DC]/10 pt-6">
                  {plan.features.map((feat) => (
                    <li
                      key={feat.id}
                      className="flex items-start gap-2.5 text-sm text-[#A8B8C8]"
                    >
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#83B8B0]" />
                      <span>{feat.label}</span>
                    </li>
                  ))}
                </ul>

                {plan.thirdPartyNote && (
                  <p className="mt-5 rounded-xl border border-[#EAE5DC]/10 bg-[#090D12]/70 p-3 text-[11px] leading-relaxed text-[#A8B8C8]/90">
                    {plan.thirdPartyNote}
                  </p>
                )}
              </div>

              <div className="mt-8 pt-2">
                {/* STRICT BUSINESS RULE #10: Button MUST say exactly "Contact RMS" */}
                <button
                  type="button"
                  onClick={() =>
                    openContact({
                      source: "PRICING",
                      enquiryType: "PRICING",
                      planSlug: plan.slug,
                      planName: plan.name,
                      contextSummary: `${plan.name} plan (${plan.monthlyPriceLabel})`,
                      heading: `Discuss ${plan.name} with RMS`,
                    })
                  }
                  className={`rms-slide-btn flex h-12 w-full items-center justify-center gap-2 rounded-full text-xs font-semibold uppercase tracking-[0.18em] transition-colors cursor-pointer ${
                    plan.isFeatured
                      ? "bg-[#EAE5DC] text-[#090D12] hover:bg-[#D6C6B0]"
                      : "border border-[#EAE5DC]/25 bg-[#090D12] text-[#EAE5DC] hover:border-[#83B8B0]"
                  }`}
                >
                  <span className="rms-slide-track">
                    <span className="rms-slide-primary">Contact RMS</span>
                    <span className="rms-slide-clone" aria-hidden="true">
                      Contact RMS
                    </span>
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </EditorialReveal>
          ))}
        </div>

        {/* Transparent Third-Party Usage Notice */}
        <div className="mt-10 flex items-start gap-3 rounded-2xl border border-[#EAE5DC]/12 bg-[#151D27]/60 p-5 text-xs leading-relaxed text-[#A8B8C8]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#83B8B0]" />
          <p>
            <strong className="font-semibold text-[#EAE5DC]">
              Transparent Third-Party Provider Policy:
            </strong>{" "}
            RMS never advertises unlimited third-party messaging or telephony. Meta WhatsApp Business Cloud API conversations, telephony minutes for AI voice workflows, SMS notifications, and payment gateway transaction fees (such as Razorpay or Stripe) apply separately based on configured provider usage and are scoped openly during consultation.
          </p>
        </div>

        {/* Modular Add-Ons Catalogue */}
        {addOns.length > 0 && (
          <section className="mt-24 border-t border-[#EAE5DC]/10 pt-16">
            <div className="max-w-3xl">
              <SectionEyebrow>Optional Add-Ons & Scoped Expansions</SectionEyebrow>
              <h2 className="mt-3 font-serif text-3xl text-[#EAE5DC] sm:text-5xl">
                Expand only what your outlets need.
              </h2>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2">
              {addOns.map((addon) => (
                <div
                  key={addon.id}
                  className="flex flex-col justify-between rounded-2xl border border-[#EAE5DC]/12 bg-[#151D27]/65 p-6"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#D6C6B0]">
                        {FREQUENCY_LABEL[addon.billingFrequency]}
                      </span>
                      <AvailabilityBadge status={addon.availabilityStatus} />
                    </div>
                    <h3 className="mt-3 font-serif text-2xl text-[#EAE5DC]">
                      {addon.name}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#A8B8C8]">
                      {addon.description}
                    </p>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#EAE5DC]/10 pt-4">
                    <div>
                      <p className="font-mono text-xs font-semibold text-[#EAE5DC]">
                        {addon.priceLabel}
                      </p>
                      {addon.planLinks.length > 0 && (
                        <p className="mt-0.5 text-[11px] text-[#A8B8C8]">
                          Compatible with{" "}
                          {addon.planLinks.map((l) => l.plan.name).join(", ")}
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        openContact({
                          source: "PRICING",
                          enquiryType: "PRICING",
                          features: [addon.name],
                          contextSummary: `Add-on enquiry: ${addon.name}`,
                        })
                      }
                      className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#83B8B0] hover:text-[#EAE5DC] cursor-pointer"
                    >
                      Contact RMS
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
