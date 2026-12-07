"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, ChevronDown, Play, Star } from "lucide-react";
import { EditorialReveal, SectionEyebrow } from "@/components/ui/editorial";
import { useContactModal } from "@/components/contact/contact-context";
import type { ResolvedSection } from "@/lib/cms";

interface TestimonialDTO {
  id: string;
  authorName: string;
  authorRole: string | null;
  businessName: string;
  businessType: string | null;
  quote: string;
  rating: number;
}

interface FaqDTO {
  id: string;
  question: string;
  answer: string;
  category: string;
}

export function FinalCtaSection({
  section,
  testimonials,
  faqs,
}: {
  section?: ResolvedSection;
  testimonials: TestimonialDTO[];
  faqs: FaqDTO[];
}) {
  const { openContact } = useContactModal();
  const [openFaqId, setOpenFaqId] = useState<string | null>(faqs[0]?.id ?? null);

  return (
    <section className="relative border-t border-[#EAE5DC]/10 bg-[#090D12]">
      {/* Published Genuine Testimonials (Only rendered when admin has approved real entries) */}
      {testimonials.length > 0 && (
        <div className="border-b border-[#EAE5DC]/10 bg-[#151D27]/50 py-20 sm:py-24">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <SectionEyebrow>Hospitality Voices</SectionEyebrow>
            <h2 className="mt-3 font-serif text-3xl text-[#EAE5DC] sm:text-5xl">
              From teams running on RMS.
            </h2>
            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {testimonials.map((t) => (
                <blockquote
                  key={t.id}
                  className="flex flex-col justify-between rounded-2xl border border-[#EAE5DC]/12 bg-[#090D12] p-6"
                >
                  <div>
                    <div className="flex gap-1 text-[#D6C6B0]">
                      {Array.from({ length: t.rating }).map((_, idx) => (
                        <Star key={idx} className="h-3.5 w-3.5 fill-current" />
                      ))}
                    </div>
                    <p className="mt-4 font-editorial text-xl italic leading-relaxed text-[#EAE5DC]">
                      &ldquo;{t.quote}&rdquo;
                    </p>
                  </div>
                  <footer className="mt-6 border-t border-[#EAE5DC]/10 pt-4">
                    <p className="text-sm font-semibold text-[#EAE5DC]">
                      {t.authorName}
                    </p>
                    <p className="text-xs text-[#A8B8C8]">
                      {[t.authorRole, t.businessName, t.businessType]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Published FAQs */}
      {faqs.length > 0 && (
        <div className="border-b border-[#EAE5DC]/10 py-20 sm:py-24">
          <div className="mx-auto max-w-5xl px-5 sm:px-8">
            <EditorialReveal>
              <SectionEyebrow>Questions & Clarity</SectionEyebrow>
              <h2 className="mt-3 font-serif text-3xl text-[#EAE5DC] sm:text-5xl">
                Before you talk to our team.
              </h2>
            </EditorialReveal>

            <div className="mt-10 divide-y divide-[#EAE5DC]/10 border-y border-[#EAE5DC]/10">
              {faqs.map((faq) => {
                const isOpen = openFaqId === faq.id;
                return (
                  <div key={faq.id} className="py-5">
                    <button
                      type="button"
                      onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-4 text-left cursor-pointer"
                    >
                      <span className="font-serif text-xl text-[#EAE5DC] sm:text-2xl">
                        {faq.question}
                      </span>
                      <ChevronDown
                        className={`h-5 w-5 shrink-0 text-[#83B8B0] transition-transform duration-300 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[#A8B8C8]">
                        {faq.answer}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Dramatic Final CTA Transition */}
      {(!section || section.isVisible) && (
        <div className="relative overflow-hidden py-24 sm:py-32 lg:py-40">
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse at 50% 0%, rgba(131,184,176,0.16), transparent 60%), radial-gradient(circle at 80% 90%, rgba(214,198,176,0.1), transparent 45%)",
            }}
            aria-hidden="true"
          />

          <div className="relative z-10 mx-auto max-w-5xl px-5 text-center sm:px-8">
            <EditorialReveal>
              <SectionEyebrow className="justify-center">
                {section?.eyebrow || "Direct Consultation"}
              </SectionEyebrow>
              <h2 className="mt-5 font-serif text-4xl leading-[0.95] tracking-tight text-[#EAE5DC] sm:text-6xl lg:text-7xl">
                {section?.headline ||
                  "MAKE EVERY PART OF YOUR RESTAURANT WORK TOGETHER."}
              </h2>
              <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-[#A8B8C8] sm:text-lg">
                {section?.subheadline ||
                  "Discover a more intelligent way to run your food business."}
              </p>

              <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={() =>
                    openContact({
                      source: "HOMEPAGE",
                      enquiryType: "GENERAL",
                      contextSummary: "Final CTA — Talk to RMS",
                    })
                  }
                  className="rms-slide-btn inline-flex h-14 items-center gap-3 rounded-full bg-[#EAE5DC] px-8 text-xs font-semibold uppercase tracking-[0.18em] text-[#090D12] hover:bg-[#D6C6B0] cursor-pointer"
                >
                  <span className="rms-slide-track">
                    <span className="rms-slide-primary">
                      {section?.ctaPrimaryLabel || "Talk to RMS"}
                    </span>
                    <span className="rms-slide-clone" aria-hidden="true">
                      {section?.ctaPrimaryLabel || "Talk to RMS"}
                    </span>
                  </span>
                  <ArrowUpRight className="h-4 w-4" />
                </button>

                <Link
                  href="/demo"
                  className="inline-flex h-14 items-center gap-2.5 rounded-full border border-[#EAE5DC]/20 bg-[#151D27] px-7 text-xs font-semibold uppercase tracking-[0.18em] text-[#EAE5DC] transition-colors hover:border-[#83B8B0]"
                >
                  <Play className="h-3.5 w-3.5 text-[#83B8B0]" />
                  {section?.ctaSecondaryLabel || "Experience the Platform"}
                </Link>
              </div>
            </EditorialReveal>
          </div>
        </div>
      )}
    </section>
  );
}
