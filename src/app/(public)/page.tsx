import React from "react";
import type { Metadata } from "next";
import {
  buildPageMetadata,
  getPageSections,
  getPublicFaqs,
  getPublishedTestimonials,
} from "@/lib/cms";
import { HeroSection } from "@/components/home/hero-section";
import { RealitySection } from "@/components/home/reality-section";
import { TransformationSection } from "@/components/home/transformation-section";
import { PlatformShowcase } from "@/components/home/platform-showcase";
import { AiHospitalitySection } from "@/components/home/ai-hospitality-section";
import { SolutionsSection } from "@/components/home/solutions-section";
import { RetentionSection } from "@/components/home/retention-section";
import { DevicesSection } from "@/components/home/devices-section";
import { FinalCtaSection } from "@/components/home/final-cta-section";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("home", "/");
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ preview?: string }>;
}) {
  const sp = await searchParams;
  const preview = sp.preview === "1";

  const [sections, testimonials, faqs] = await Promise.all([
    getPageSections("home", preview),
    getPublishedTestimonials(),
    getPublicFaqs(),
  ]);

  return (
    <>
      <HeroSection section={sections["hero"]} />
      <RealitySection section={sections["reality"]} />
      <TransformationSection section={sections["transformation"]} />
      <PlatformShowcase />
      <AiHospitalitySection section={sections["ai-hospitality"]} />
      <SolutionsSection />
      <RetentionSection section={sections["retention"]} />
      <DevicesSection />
      <FinalCtaSection
        section={sections["final-cta"]}
        testimonials={testimonials}
        faqs={faqs}
      />
    </>
  );
}
