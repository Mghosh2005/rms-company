import React from "react";
import { getPublicCompanySettings, getPublicPricingCatalog } from "@/lib/cms";
import { ContactProvider } from "@/components/contact/contact-context";
import { ContactModal } from "@/components/contact/contact-modal";
import { SmoothScrollController } from "@/components/motion/smooth-scroll";
import { SiteHeader } from "./site-header";
import { SiteFooter } from "./site-footer";

export async function PublicChrome({ children }: { children: React.ReactNode }) {
  const [company, pricing] = await Promise.all([
    getPublicCompanySettings(),
    getPublicPricingCatalog(),
  ]);

  const planSummaries = pricing.plans.map((p) => ({
    slug: p.slug,
    name: p.name,
    monthlyPriceLabel: p.monthlyPriceLabel,
  }));

  return (
    <ContactProvider company={company} plans={planSummaries}>
      <SmoothScrollController />
      <div className="flex min-h-screen flex-col bg-[#090D12] text-[#EAE5DC]">
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter />
      </div>
      <ContactModal />
    </ContactProvider>
  );
}
