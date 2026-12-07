import React from "react";
import type { Metadata } from "next";
import { buildPageMetadata, getPublicCompanySettings } from "@/lib/cms";
import { SectionEyebrow } from "@/components/ui/editorial";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("terms", "/terms");
}

export default async function TermsPage() {
  const company = await getPublicCompanySettings();

  return (
    <div className="bg-[#090D12] pt-32 pb-24">
      <div className="mx-auto max-w-4xl px-5 sm:px-8">
        <SectionEyebrow>Commercial Engagement Terms</SectionEyebrow>
        <h1 className="mt-4 font-serif text-4xl text-[#EAE5DC] sm:text-6xl">
          Terms of Service
        </h1>
        <p className="mt-4 font-mono text-xs text-[#A8B8C8]">
          Direct consultation and commercial scoping terms for {company.companyName}.
        </p>

        <div className="mt-10 space-y-8 border-t border-[#EAE5DC]/10 pt-8 text-sm leading-relaxed text-[#A8B8C8]">
          <section className="space-y-2">
            <h2 className="font-serif text-2xl text-[#EAE5DC]">
              1. Informational Website & Direct Sales Model
            </h2>
            <p>
              All plan pricing, setup fee estimates, add-on descriptions, and capability listings published on this website are informational. Purchasing, billing agreements, infrastructure provisioning, and onboarding are executed exclusively via direct agreement with the {company.companyName} team.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-serif text-2xl text-[#EAE5DC]">
              2. Demo Requests & Walkthrough Scheduling
            </h2>
            <p>
              Submitting a product demonstration request records an enquiry for our advisory team. Demo times are arranged manually after a representative contacts your business; submission does not guarantee an automated reservation or confirmed slot.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-serif text-2xl text-[#EAE5DC]">
              3. Third-Party Provider Services
            </h2>
            <p>
              External integrations — including Meta WhatsApp Cloud API, telephony and AI voice providers, SMS gateways, and live card/UPI payment processors — carry separate third-party usage terms and provider charges that are scoped transparently prior to activation.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-serif text-2xl text-[#EAE5DC]">
              4. Feature Availability & Roadmap Transparency
            </h2>
            <p>
              Capabilities marked as Configurable/Beta or Upcoming/Custom Scope indicate modules requiring external credentials, hardware bridges, or custom engineering scope documented during commercial onboarding.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
