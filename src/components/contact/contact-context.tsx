"use client";

import React, { createContext, useCallback, useContext, useState } from "react";
import type { BusinessType, EnquiryType, LeadSource } from "@prisma/client";
import { trackAnalyticsEvent } from "@/lib/analytics";

export interface ContactModalPreset {
  source?: LeadSource;
  enquiryType?: EnquiryType;
  planSlug?: string | null;
  planName?: string | null;
  features?: string[];
  businessType?: BusinessType;
  contextSummary?: string | null;
  heading?: string;
  subheading?: string;
}

export interface PublicCompanyContactInfo {
  companyName: string;
  tagline: string;
  logoUrl: string | null;
  darkLogoUrl: string | null;
  companyEmail: string | null;
  salesEmail: string | null;
  supportEmail: string | null;
  phone: string | null;
  whatsappNumber: string | null;
  whatsappDefaultMessage: string | null;
  address: string | null;
  workingHours: string | null;
  mapUrl: string | null;
  liveDemoUrl: string | null;
  guestStorefrontDemoUrl: string | null;
  twitterUrl: string | null;
  linkedinUrl: string | null;
  instagramUrl: string | null;
  youtubeUrl: string | null;
  footerDescription: string | null;
  copyrightText: string | null;
}

interface ContactContextValue {
  isOpen: boolean;
  preset: ContactModalPreset;
  company: PublicCompanyContactInfo;
  plans: Array<{ slug: string; name: string; monthlyPriceLabel: string }>;
  openContact: (preset?: ContactModalPreset) => void;
  closeContact: () => void;
}

const ContactContext = createContext<ContactContextValue | null>(null);

export function ContactProvider({
  company,
  plans,
  children,
}: {
  company: PublicCompanyContactInfo;
  plans: Array<{ slug: string; name: string; monthlyPriceLabel: string }>;
  children: React.ReactNode;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [preset, setPreset] = useState<ContactModalPreset>({});

  const openContact = useCallback((nextPreset: ContactModalPreset = {}) => {
    setPreset(nextPreset);
    setIsOpen(true);
    trackAnalyticsEvent({
      event: nextPreset.planSlug ? "pricing_plan_select" : "contact_cta_click",
      source: nextPreset.source || "HOMEPAGE",
      planSlug: nextPreset.planSlug || undefined,
      label: nextPreset.contextSummary || nextPreset.heading || "Talk to RMS",
    });
  }, []);

  const closeContact = useCallback(() => {
    setIsOpen(false);
  }, []);

  return (
    <ContactContext.Provider
      value={{
        isOpen,
        preset,
        company,
        plans,
        openContact,
        closeContact,
      }}
    >
      {children}
    </ContactContext.Provider>
  );
}

export function useContactModal(): ContactContextValue {
  const ctx = useContext(ContactContext);
  if (!ctx) {
    throw new Error("useContactModal must be used inside ContactProvider");
  }
  return ctx;
}
