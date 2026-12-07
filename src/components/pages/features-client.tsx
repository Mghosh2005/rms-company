"use client";

import React, { useMemo, useState } from "react";
import { ArrowUpRight, Search } from "lucide-react";
import type { FeatureAvailability, FeatureCategory } from "@prisma/client";
import { trackAnalyticsEvent } from "@/lib/analytics";
import { FEATURE_CATEGORY_LABELS } from "@/lib/validation";
import { AvailabilityBadge, SectionEyebrow } from "@/components/ui/editorial";
import { DeviceFrame } from "@/components/ui/device-frame";
import { useContactModal } from "@/components/contact/contact-context";

export interface PublicFeatureDTO {
  id: string;
  slug: string;
  name: string;
  category: FeatureCategory;
  description: string;
  businessBenefit: string;
  availabilityStatus: FeatureAvailability;
  imageUrl: string | null;
  imageAlt: string | null;
  moduleRef: string | null;
}

const CATEGORY_ORDER: FeatureCategory[] = [
  "CUSTOMER_EXPERIENCE",
  "RESTAURANT_OPERATIONS",
  "AI_AND_AUTOMATION",
  "INVENTORY_AND_SUPPLY",
  "MANAGEMENT_AND_INTELLIGENCE",
];

export function FeaturesClient({ features }: { features: PublicFeatureDTO[] }) {
  const { openContact } = useContactModal();
  const [selectedCategory, setSelectedCategory] = useState<"ALL" | FeatureCategory>("ALL");
  const [statusFilter, setStatusFilter] = useState<"ALL" | FeatureAvailability>("ALL");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return features.filter((f) => {
      if (selectedCategory !== "ALL" && f.category !== selectedCategory) return false;
      if (statusFilter !== "ALL" && f.availabilityStatus !== statusFilter) return false;
      if (
        q &&
        !f.name.toLowerCase().includes(q) &&
        !f.description.toLowerCase().includes(q) &&
        !f.businessBenefit.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [features, selectedCategory, statusFilter, query]);

  const grouped = useMemo(() => {
    return CATEGORY_ORDER.map((cat) => ({
      category: cat,
      label: FEATURE_CATEGORY_LABELS[cat],
      items: filtered.filter((f) => f.category === cat),
    })).filter((g) => g.items.length > 0);
  }, [filtered]);

  return (
    <div className="bg-[#090D12] pt-32 pb-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="max-w-4xl border-b border-[#EAE5DC]/10 pb-12">
          <SectionEyebrow>Capability Architecture</SectionEyebrow>
          <h1 className="mt-4 font-serif text-4xl leading-[0.96] tracking-tight text-[#EAE5DC] sm:text-6xl lg:text-7xl">
            EVERY CAPABILITY ENGINEERED AS ONE SYSTEM.
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#A8B8C8] sm:text-lg">
            Inspect every module inside RMS — with honest readiness indicators distinguishing capabilities live in the platform today from configurable beta modules and scoped roadmap integrations.
          </p>
        </div>

        {/* Interactive Filter Bar */}
        <div className="mt-10 flex flex-col gap-5 rounded-3xl border border-[#EAE5DC]/12 bg-[#151D27]/75 p-5 sm:p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-[#A8B8C8]" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search capabilities (e.g. KDS, BOM, WhatsApp, QR, Billing)..."
                aria-label="Search RMS capabilities"
                className="h-11 w-full rounded-full border border-[#EAE5DC]/15 bg-[#090D12] pl-10 pr-4 text-sm text-[#EAE5DC] placeholder:text-[#A8B8C8]/50 focus:border-[#83B8B0] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {(["ALL", "LIVE", "BETA", "UPCOMING"] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => {
                    setStatusFilter(status);
                    trackAnalyticsEvent({
                      event: "feature_interaction",
                      category: `status:${status}`,
                    });
                  }}
                  className={`rounded-full border px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                    statusFilter === status
                      ? "border-[#83B8B0] bg-[#83B8B0]/15 text-[#EAE5DC]"
                      : "border-[#EAE5DC]/15 bg-[#090D12]/60 text-[#A8B8C8] hover:text-[#EAE5DC]"
                  }`}
                >
                  {status === "ALL"
                    ? "All Statuses"
                    : status === "LIVE"
                      ? "Live"
                      : status === "BETA"
                        ? "Configurable / Beta"
                        : "Upcoming / Custom"}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-2 border-t border-[#EAE5DC]/10 pt-4">
            <button
              type="button"
              onClick={() => setSelectedCategory("ALL")}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                selectedCategory === "ALL"
                  ? "border-[#EAE5DC] bg-[#EAE5DC] text-[#090D12]"
                  : "border-[#EAE5DC]/15 text-[#A8B8C8] hover:text-[#EAE5DC]"
              }`}
            >
              All Categories ({features.length})
            </button>
            {CATEGORY_ORDER.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat);
                  trackAnalyticsEvent({
                    event: "feature_interaction",
                    category: cat,
                  });
                }}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  selectedCategory === cat
                    ? "border-[#EAE5DC] bg-[#EAE5DC] text-[#090D12]"
                    : "border-[#EAE5DC]/15 text-[#A8B8C8] hover:text-[#EAE5DC]"
                }`}
              >
                {FEATURE_CATEGORY_LABELS[cat]}
              </button>
            ))}
          </div>
        </div>

        {/* Grouped Editorial Showcases */}
        <div className="mt-16 space-y-24">
          {grouped.length === 0 ? (
            <div className="rounded-3xl border border-[#EAE5DC]/10 bg-[#151D27]/50 p-12 text-center">
              <p className="font-serif text-2xl text-[#EAE5DC]">
                No capabilities match those filters.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setSelectedCategory("ALL");
                  setStatusFilter("ALL");
                }}
                className="mt-4 text-xs uppercase tracking-[0.18em] text-[#83B8B0] underline underline-offset-4 cursor-pointer"
              >
                Reset capability filters
              </button>
            </div>
          ) : (
            grouped.map((group) => (
              <section key={group.category} className="space-y-12">
                <div className="flex flex-col justify-between gap-4 border-b border-[#EAE5DC]/12 pb-5 sm:flex-row sm:items-end">
                  <div>
                    <SectionEyebrow>{group.label}</SectionEyebrow>
                    <h2 className="mt-2 font-serif text-3xl text-[#EAE5DC] sm:text-4xl">
                      {group.label}
                    </h2>
                  </div>
                  <span className="font-mono text-xs text-[#A8B8C8]">
                    {group.items.length} capability modules
                  </span>
                </div>

                <div className="space-y-14">
                  {group.items.map((feat, idx) => {
                    const isMobileVisual =
                      feat.imageUrl?.includes("mobile") ?? false;
                    return (
                      <article
                        key={feat.id}
                        className="grid grid-cols-1 items-center gap-8 rounded-3xl border border-[#EAE5DC]/12 bg-[#151D27]/60 p-6 sm:p-8 lg:grid-cols-12 lg:gap-12"
                      >
                        <div
                          className={`space-y-5 lg:col-span-6 ${
                            idx % 2 === 1 ? "lg:order-2" : "lg:order-1"
                          }`}
                        >
                          <div className="flex flex-wrap items-center gap-3">
                            <AvailabilityBadge status={feat.availabilityStatus} />
                            {feat.moduleRef && (
                              <span className="font-mono text-[11px] text-[#A8B8C8]/75">
                                {feat.moduleRef}
                              </span>
                            )}
                          </div>

                          <h3 className="font-serif text-3xl leading-[1.06] text-[#EAE5DC]">
                            {feat.name}
                          </h3>

                          <p className="text-sm sm:text-base leading-relaxed text-[#A8B8C8]">
                            {feat.description}
                          </p>

                          <div className="rounded-2xl border border-[#EAE5DC]/10 bg-[#090D12]/80 p-4">
                            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#D6C6B0]">
                              Business Outcome
                            </p>
                            <p className="mt-1.5 text-sm leading-relaxed text-[#EAE5DC]/90">
                              {feat.businessBenefit}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              openContact({
                                source: "FEATURES",
                                enquiryType: "FEATURE",
                                features: [feat.name],
                                contextSummary: `Feature enquiry: ${feat.name}`,
                              })
                            }
                            className="inline-flex items-center gap-2 rounded-full border border-[#EAE5DC]/20 bg-[#090D12] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#EAE5DC] transition-colors hover:border-[#83B8B0] cursor-pointer"
                          >
                            Contact RMS about this capability
                            <ArrowUpRight className="h-3.5 w-3.5 text-[#83B8B0]" />
                          </button>
                        </div>

                        <div
                          className={`lg:col-span-6 ${
                            idx % 2 === 1 ? "lg:order-1" : "lg:order-2"
                          }`}
                        >
                          {feat.imageUrl ? (
                            <DeviceFrame
                              src={feat.imageUrl}
                              alt={feat.imageAlt || feat.name}
                              variant={isMobileVisual ? "phone" : "desktop"}
                            />
                          ) : (
                            <div className="rounded-2xl border border-[#EAE5DC]/10 bg-[#090D12] p-8 text-center">
                              <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#A8B8C8]">
                                Scoped Architecture Module
                              </p>
                            </div>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
