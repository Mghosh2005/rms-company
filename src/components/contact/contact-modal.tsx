"use client";

import React, { useEffect } from "react";
import { Mail, MessageCircle, Phone, X } from "lucide-react";
import { formatWhatsAppHref } from "@/lib/validation";
import { useContactModal } from "./contact-context";
import { EnquiryForm } from "./enquiry-form";

export function ContactModal() {
  const { isOpen, preset, company, plans, closeContact } = useContactModal();

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeContact();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, closeContact]);

  if (!isOpen) return null;

  const whatsappHref = formatWhatsAppHref(
    company.whatsappNumber,
    company.whatsappDefaultMessage,
  );
  const directEmail = company.salesEmail || company.companyEmail;
  const hasDirectChannels = Boolean(whatsappHref || company.phone || directEmail);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#090D12]/80 backdrop-blur-md sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rms-contact-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeContact();
      }}
    >
      <div className="relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-t-3xl border border-[#EAE5DC]/15 bg-[#151D27] p-6 shadow-2xl sm:rounded-3xl sm:p-8">
        <div className="flex items-start justify-between gap-4 border-b border-[#EAE5DC]/10 pb-5">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#83B8B0]">
              Direct RMS Consultation
            </p>
            <h2
              id="rms-contact-modal-title"
              className="mt-1.5 font-serif text-3xl sm:text-4xl tracking-tight text-[#EAE5DC]"
            >
              {preset.heading || "Talk directly with the RMS team."}
            </h2>
            <p className="mt-2 max-w-xl text-sm text-[#A8B8C8]">
              {preset.subheading ||
                "Share your business details and our advisors will contact you to discuss requirements, arrange a tailored walkthrough, and quote your setup."}
            </p>
          </div>
          <button
            type="button"
            onClick={closeContact}
            aria-label="Close contact dialog"
            className="rounded-full border border-[#EAE5DC]/15 bg-[#202B37] p-2 text-[#A8B8C8] transition-colors hover:border-[#EAE5DC]/40 hover:text-[#EAE5DC] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {hasDirectChannels && (
          <div className="mt-5 flex flex-wrap items-center gap-2.5 border-b border-[#EAE5DC]/10 pb-5">
            <span className="mr-1 font-mono text-[11px] uppercase tracking-[0.18em] text-[#A8B8C8]">
              Direct channels:
            </span>
            {whatsappHref && (
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-[#83B8B0]/35 bg-[#202B37] px-3.5 py-1.5 text-xs font-medium text-[#EAE5DC] hover:border-[#83B8B0]"
              >
                <MessageCircle className="h-3.5 w-3.5 text-[#83B8B0]" />
                WhatsApp
              </a>
            )}
            {company.phone && (
              <a
                href={`tel:${company.phone}`}
                className="inline-flex items-center gap-2 rounded-full border border-[#EAE5DC]/15 bg-[#202B37] px-3.5 py-1.5 text-xs font-medium text-[#EAE5DC] hover:border-[#D6C6B0]"
              >
                <Phone className="h-3.5 w-3.5 text-[#D6C6B0]" />
                {company.phone}
              </a>
            )}
            {directEmail && (
              <a
                href={`mailto:${directEmail}`}
                className="inline-flex items-center gap-2 rounded-full border border-[#EAE5DC]/15 bg-[#202B37] px-3.5 py-1.5 text-xs font-medium text-[#EAE5DC] hover:border-[#D6C6B0]"
              >
                <Mail className="h-3.5 w-3.5 text-[#D6C6B0]" />
                {directEmail}
              </a>
            )}
          </div>
        )}

        <div className="mt-5">
          <EnquiryForm
            key={JSON.stringify(preset)}
            preset={preset}
            company={company}
            plans={plans}
            compact
          />
        </div>
      </div>
    </div>
  );
}
