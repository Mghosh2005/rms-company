import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { buildPageMetadata, getPublicCompanySettings } from "@/lib/cms";
import { SectionEyebrow } from "@/components/ui/editorial";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("privacy", "/privacy");
}

export default async function PrivacyPage() {
  const company = await getPublicCompanySettings();
  const contactEmail = company.companyEmail || company.salesEmail || company.supportEmail;

  return (
    <div className="bg-[#090D12] pt-32 pb-24">
      <div className="mx-auto max-w-4xl px-5 sm:px-8">
        <SectionEyebrow>Legal & Data Stewardship</SectionEyebrow>
        <h1 className="mt-4 font-serif text-4xl text-[#EAE5DC] sm:text-6xl">
          Privacy Policy
        </h1>
        <p className="mt-4 font-mono text-xs text-[#A8B8C8]">
          Applies to the {company.companyName} company website and sales enquiry portal.
        </p>

        <div className="mt-10 space-y-8 border-t border-[#EAE5DC]/10 pt-8 text-sm leading-relaxed text-[#A8B8C8]">
          <section className="space-y-2">
            <h2 className="font-serif text-2xl text-[#EAE5DC]">
              1. Information Submitted via Enquiries
            </h2>
            <p>
              When you submit an enquiry or demo request on this website, we collect the details you provide — including contact name, business name, work email, phone number, business format, outlet count, package interests, preferred contact channel, and your message — solely so the {company.companyName} team can review your requirements and respond directly.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-serif text-2xl text-[#EAE5DC]">
              2. Separation from Operational Restaurant Data
            </h2>
            <p>
              Enquiry records stored in the {company.companyName} company CRM are maintained separately from live hospitality tenant operational databases. Submitting a website enquiry does not automatically create an RMS tenant account or activate a subscription.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-serif text-2xl text-[#EAE5DC]">
              3. Privacy-Conscious Analytics
            </h2>
            <p>
              Page navigation and call-to-action telemetry measure aggregate product interest without transmitting personal contact details or lead fields in analytics events.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-serif text-2xl text-[#EAE5DC]">
              4. Contact Regarding Your Data
            </h2>
            <p>
              To request correction or removal of an enquiry record, please reach out through our{" "}
              <Link href="/contact" className="text-[#83B8B0] underline underline-offset-4">
                direct contact page
              </Link>
              {contactEmail ? ` or write to ${contactEmail}.` : "."}
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
