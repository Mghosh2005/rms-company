"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  Mail,
  MessageCircle,
  Phone,
  Send,
  Sparkles,
} from "lucide-react";
import type { BusinessType, ContactMethod, EnquiryType, LeadSource } from "@prisma/client";
import { trackAnalyticsEvent } from "@/lib/analytics";
import {
  BUSINESS_TYPE_LABELS,
  CONTACT_METHOD_LABELS,
  formatWhatsAppHref,
} from "@/lib/validation";
import type { ContactModalPreset, PublicCompanyContactInfo } from "./contact-context";

const FEATURE_OPTIONS = [
  "QR Menu & Ordering",
  "POS & Billing",
  "Kitchen Display & KOT",
  "Waiter Mobile App",
  "Recipe-Linked Inventory",
  "WhatsApp Automation",
  "AI Voice Receptionist",
  "Multi-Outlet Management",
  "Customer Retention & Reviews",
  "Business Analytics",
];

export function EnquiryForm({
  preset,
  company,
  plans,
  compact = false,
  onSuccess,
}: {
  preset?: ContactModalPreset;
  company: PublicCompanyContactInfo;
  plans: Array<{ slug: string; name: string; monthlyPriceLabel: string }>;
  compact?: boolean;
  onSuccess?: () => void;
}) {
  const [contactPerson, setContactPerson] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [businessType, setBusinessType] = useState<BusinessType>(
    preset?.businessType ?? "RESTAURANT",
  );
  const [outletsCount, setOutletsCount] = useState<number>(1);
  const [interestedPlanSlug, setInterestedPlanSlug] = useState<string>(
    preset?.planSlug ?? "",
  );
  const [interestedFeatures, setInterestedFeatures] = useState<string[]>(
    preset?.features ?? [],
  );
  const [preferredContactMethod, setPreferredContactMethod] =
    useState<ContactMethod>("PHONE");
  const [preferredTimeframe, setPreferredTimeframe] = useState("");
  const [message, setMessage] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<{
    referenceCode: string;
    confirmationMessage: string;
    isDemoEnquiry: boolean;
  } | null>(null);

  const source: LeadSource = preset?.source ?? "CONTACT";
  const enquiryType: EnquiryType = preset?.enquiryType ?? "GENERAL";
  const selectedPlan = plans.find((p) => p.slug === interestedPlanSlug);

  function toggleFeature(feat: string) {
    setInterestedFeatures((prev) =>
      prev.includes(feat) ? prev.filter((item) => item !== feat) : [...prev, feat],
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contactPerson,
          businessName,
          email,
          phone,
          businessType,
          outletsCount: Number(outletsCount) || 1,
          interestedPlanSlug: interestedPlanSlug || null,
          interestedPlanName: selectedPlan?.name || preset?.planName || null,
          interestedFeatures,
          preferredContactMethod,
          preferredTimeframe: preferredTimeframe || null,
          message: message || null,
          source,
          enquiryType,
          contextSummary:
            preset?.contextSummary ||
            (selectedPlan ? `Enquiry regarding ${selectedPlan.name} plan` : null),
        }),
      });

      const json = (await res.json()) as {
        ok: boolean;
        error?: string;
        confirmationMessage?: string;
        data?: { referenceCode: string; isDemoEnquiry: boolean };
      };

      if (!res.ok || !json.ok || !json.data) {
        setError(json.error ?? "Unable to submit your enquiry. Please check your details.");
        return;
      }

      trackAnalyticsEvent({
        event: json.data.isDemoEnquiry ? "demo_enquiry_submit" : "enquiry_form_submit",
        source,
        planSlug: interestedPlanSlug || undefined,
      });

      setSubmitted({
        referenceCode: json.data.referenceCode,
        confirmationMessage:
          json.confirmationMessage ??
          "Thank you for your interest in RMS. Our team will contact you shortly to understand your requirements and discuss the next steps.",
        isDemoEnquiry: json.data.isDemoEnquiry,
      });

      onSuccess?.();
    } catch {
      setError("Network issue submitting your enquiry. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const whatsappHref = formatWhatsAppHref(
    company.whatsappNumber,
    company.whatsappDefaultMessage,
  );
  const directEmail = company.salesEmail || company.companyEmail;
  const hasDirectChannels = Boolean(whatsappHref || company.phone || directEmail);

  if (submitted) {
    return (
      <div className="rounded-2xl border border-[#83B8B0]/35 bg-[#151D27]/90 p-6 sm:p-8 text-[#EAE5DC]">
        <div className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#83B8B0]/40 bg-[#83B8B0]/15 text-[#83B8B0]">
          <CheckCircle2 className="h-5 w-5" />
        </div>
        <p className="mt-4 font-mono text-xs uppercase tracking-[0.2em] text-[#83B8B0]">
          Enquiry Recorded · {submitted.referenceCode}
        </p>
        <h3 className="mt-2 font-serif text-2xl sm:text-3xl tracking-tight text-[#EAE5DC]">
          Your enquiry is with the RMS team.
        </h3>
        <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#A8B8C8]">
          {submitted.confirmationMessage}
        </p>
        {submitted.isDemoEnquiry && (
          <p className="mt-3 rounded-lg border border-[#EAE5DC]/10 bg-[#090D12]/60 px-3.5 py-2.5 text-xs text-[#D6C6B0]">
            Product demonstrations are arranged personally after an advisor reviews your venue setup — no automated slot has been booked yet.
          </p>
        )}

        {hasDirectChannels && (
          <div className="mt-6 border-t border-[#EAE5DC]/10 pt-5">
            <p className="text-xs uppercase tracking-[0.18em] text-[#A8B8C8]">
              Need immediate assistance? Reach us directly:
            </p>
            <div className="mt-3 flex flex-wrap gap-3">
              {whatsappHref && (
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-[#83B8B0]/30 bg-[#202B37] px-4 py-2 text-xs font-medium text-[#EAE5DC] hover:border-[#83B8B0]"
                >
                  <MessageCircle className="h-3.5 w-3.5 text-[#83B8B0]" />
                  WhatsApp RMS
                </a>
              )}
              {company.phone && (
                <a
                  href={`tel:${company.phone}`}
                  className="inline-flex items-center gap-2 rounded-full border border-[#EAE5DC]/15 bg-[#202B37] px-4 py-2 text-xs font-medium text-[#EAE5DC] hover:border-[#D6C6B0]"
                >
                  <Phone className="h-3.5 w-3.5 text-[#D6C6B0]" />
                  {company.phone}
                </a>
              )}
              {directEmail && (
                <a
                  href={`mailto:${directEmail}`}
                  className="inline-flex items-center gap-2 rounded-full border border-[#EAE5DC]/15 bg-[#202B37] px-4 py-2 text-xs font-medium text-[#EAE5DC] hover:border-[#D6C6B0]"
                >
                  <Mail className="h-3.5 w-3.5 text-[#D6C6B0]" />
                  {directEmail}
                </a>
              )}
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={() => setSubmitted(null)}
          className="mt-6 text-xs font-medium text-[#A8B8C8] underline underline-offset-4 hover:text-[#EAE5DC] cursor-pointer"
        >
          Submit another enquiry
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {preset?.contextSummary && (
        <div className="flex items-start gap-2.5 rounded-xl border border-[#83B8B0]/30 bg-[#83B8B0]/10 px-3.5 py-2.5 text-xs text-[#EAE5DC]">
          <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#83B8B0]" />
          <div>
            <span className="font-mono uppercase tracking-[0.14em] text-[#83B8B0]">
              Enquiry Context:
            </span>{" "}
            <span className="text-[#EAE5DC]">{preset.contextSummary}</span>
          </div>
        </div>
      )}

      <div className={compact ? "grid grid-cols-1 gap-3.5 sm:grid-cols-2" : "grid grid-cols-1 gap-4 sm:grid-cols-2"}>
        <div>
          <label htmlFor="rms-contact-person" className="mb-1.5 block text-xs font-medium text-[#A8B8C8]">
            Contact person <span className="text-[#83B8B0]">*</span>
          </label>
          <input
            id="rms-contact-person"
            type="text"
            required
            value={contactPerson}
            onChange={(e) => setContactPerson(e.target.value)}
            placeholder="Your full name"
            className="h-11 w-full rounded-xl border border-[#EAE5DC]/15 bg-[#090D12]/80 px-3.5 text-sm text-[#EAE5DC] placeholder:text-[#A8B8C8]/45 focus:border-[#83B8B0] focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="rms-business-name" className="mb-1.5 block text-xs font-medium text-[#A8B8C8]">
            Business name <span className="text-[#83B8B0]">*</span>
          </label>
          <input
            id="rms-business-name"
            type="text"
            required
            value={businessName}
            onChange={(e) => setBusinessName(e.target.value)}
            placeholder="Restaurant, café, or brand name"
            className="h-11 w-full rounded-xl border border-[#EAE5DC]/15 bg-[#090D12]/80 px-3.5 text-sm text-[#EAE5DC] placeholder:text-[#A8B8C8]/45 focus:border-[#83B8B0] focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="rms-email" className="mb-1.5 block text-xs font-medium text-[#A8B8C8]">
            Work email <span className="text-[#83B8B0]">*</span>
          </label>
          <input
            id="rms-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@yourvenue.com"
            className="h-11 w-full rounded-xl border border-[#EAE5DC]/15 bg-[#090D12]/80 px-3.5 text-sm text-[#EAE5DC] placeholder:text-[#A8B8C8]/45 focus:border-[#83B8B0] focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="rms-phone" className="mb-1.5 block text-xs font-medium text-[#A8B8C8]">
            Phone / WhatsApp number <span className="text-[#83B8B0]">*</span>
          </label>
          <input
            id="rms-phone"
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 98XXX XXXXX"
            className="h-11 w-full rounded-xl border border-[#EAE5DC]/15 bg-[#090D12]/80 px-3.5 text-sm text-[#EAE5DC] placeholder:text-[#A8B8C8]/45 focus:border-[#83B8B0] focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="rms-business-type" className="mb-1.5 block text-xs font-medium text-[#A8B8C8]">
            Business type <span className="text-[#83B8B0]">*</span>
          </label>
          <select
            id="rms-business-type"
            value={businessType}
            onChange={(e) => setBusinessType(e.target.value as BusinessType)}
            className="h-11 w-full rounded-xl border border-[#EAE5DC]/15 bg-[#090D12] px-3.5 text-sm text-[#EAE5DC] focus:border-[#83B8B0] focus:outline-none"
          >
            {(Object.keys(BUSINESS_TYPE_LABELS) as BusinessType[]).map((key) => (
              <option key={key} value={key}>
                {BUSINESS_TYPE_LABELS[key]}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="rms-outlets" className="mb-1.5 block text-xs font-medium text-[#A8B8C8]">
            Number of outlets
          </label>
          <input
            id="rms-outlets"
            type="number"
            min={1}
            max={500}
            value={outletsCount}
            onChange={(e) => setOutletsCount(Math.max(1, Number(e.target.value) || 1))}
            className="h-11 w-full rounded-xl border border-[#EAE5DC]/15 bg-[#090D12]/80 px-3.5 text-sm text-[#EAE5DC] focus:border-[#83B8B0] focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="rms-plan" className="mb-1.5 block text-xs font-medium text-[#A8B8C8]">
            Interested package
          </label>
          <select
            id="rms-plan"
            value={interestedPlanSlug}
            onChange={(e) => setInterestedPlanSlug(e.target.value)}
            className="h-11 w-full rounded-xl border border-[#EAE5DC]/15 bg-[#090D12] px-3.5 text-sm text-[#EAE5DC] focus:border-[#83B8B0] focus:outline-none"
          >
            <option value="">Discuss best fit with RMS</option>
            {plans.map((p) => (
              <option key={p.slug} value={p.slug}>
                {p.name} ({p.monthlyPriceLabel})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="rms-contact-method" className="mb-1.5 block text-xs font-medium text-[#A8B8C8]">
            Preferred contact method
          </label>
          <select
            id="rms-contact-method"
            value={preferredContactMethod}
            onChange={(e) => setPreferredContactMethod(e.target.value as ContactMethod)}
            className="h-11 w-full rounded-xl border border-[#EAE5DC]/15 bg-[#090D12] px-3.5 text-sm text-[#EAE5DC] focus:border-[#83B8B0] focus:outline-none"
          >
            {(Object.keys(CONTACT_METHOD_LABELS) as ContactMethod[]).map((method) => (
              <option key={method} value={method}>
                {CONTACT_METHOD_LABELS[method]}
              </option>
            ))}
          </select>
        </div>
      </div>

      {enquiryType === "PRODUCT_DEMO" && (
        <div>
          <label htmlFor="rms-timeframe" className="mb-1.5 block text-xs font-medium text-[#A8B8C8]">
            Preferred discussion window (for RMS advisor outreach — not an auto-confirmed slot)
          </label>
          <input
            id="rms-timeframe"
            type="text"
            value={preferredTimeframe}
            onChange={(e) => setPreferredTimeframe(e.target.value)}
            placeholder="e.g. Weekdays between 2 PM – 5 PM IST"
            className="h-11 w-full rounded-xl border border-[#EAE5DC]/15 bg-[#090D12]/80 px-3.5 text-sm text-[#EAE5DC] placeholder:text-[#A8B8C8]/45 focus:border-[#83B8B0] focus:outline-none"
          />
        </div>
      )}

      <div>
        <span className="mb-2 block text-xs font-medium text-[#A8B8C8]">
          Capabilities of interest
        </span>
        <div className="flex flex-wrap gap-2">
          {FEATURE_OPTIONS.map((feat) => {
            const active = interestedFeatures.includes(feat);
            return (
              <button
                key={feat}
                type="button"
                onClick={() => toggleFeature(feat)}
                className={`rounded-full border px-3 py-1.5 text-xs transition-colors cursor-pointer ${
                  active
                    ? "border-[#83B8B0] bg-[#83B8B0]/15 text-[#EAE5DC]"
                    : "border-[#EAE5DC]/15 bg-[#151D27]/60 text-[#A8B8C8] hover:border-[#EAE5DC]/35 hover:text-[#EAE5DC]"
                }`}
              >
                {feat}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <label htmlFor="rms-message" className="mb-1.5 block text-xs font-medium text-[#A8B8C8]">
          Tell us about your operations & goals
        </label>
        <textarea
          id="rms-message"
          rows={compact ? 3 : 4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Current setup, number of tables or service counters, kitchen stations, or specific workflows you want to connect..."
          className="w-full rounded-xl border border-[#EAE5DC]/15 bg-[#090D12]/80 p-3.5 text-sm text-[#EAE5DC] placeholder:text-[#A8B8C8]/45 focus:border-[#83B8B0] focus:outline-none"
        />
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-400/35 bg-rose-950/40 px-4 py-3 text-xs text-rose-200"
        >
          {error}
        </div>
      )}

      <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[11px] leading-relaxed text-[#A8B8C8]/80">
          Direct advisory model — RMS personnel review every enquiry personally and arrange walkthroughs, quotes, and onboarding.
        </p>

        <button
          type="submit"
          disabled={submitting}
          className="rms-slide-btn inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-[#EAE5DC] px-6 text-sm font-semibold text-[#090D12] transition-colors hover:bg-[#D6C6B0] disabled:opacity-60 cursor-pointer"
        >
          <Send className="h-4 w-4" />
          <span className="rms-slide-track">
            <span className="rms-slide-primary">
              {submitting ? "Sending Enquiry..." : "Send Enquiry to RMS"}
            </span>
            <span className="rms-slide-clone" aria-hidden="true">
              {submitting ? "Sending Enquiry..." : "Send Enquiry to RMS"}
            </span>
          </span>
        </button>
      </div>
    </form>
  );
}
