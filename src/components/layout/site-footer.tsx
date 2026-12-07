"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { useContactModal } from "@/components/contact/contact-context";
import { formatWhatsAppHref } from "@/lib/validation";
import { RmsWordmark } from "./rms-wordmark";

export function SiteFooter() {
  const { company, openContact } = useContactModal();
  const whatsappHref = formatWhatsAppHref(
    company.whatsappNumber,
    company.whatsappDefaultMessage,
  );
  const directEmail = company.salesEmail || company.companyEmail;

  return (
    <footer className="relative border-t border-[#EAE5DC]/10 bg-[#090D12] text-[#EAE5DC]">
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-24">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-5 space-y-6">
            <RmsWordmark companyName={company.companyName} />
            <p className="max-w-md text-sm leading-relaxed text-[#A8B8C8]">
              {company.footerDescription ||
                "An intelligent operating platform connecting customer interactions, kitchen execution, billing, inventory, and analytics for modern food businesses."}
            </p>

            <div className="pt-2">
              <button
                type="button"
                onClick={() =>
                  openContact({
                    source: "HOMEPAGE",
                    enquiryType: "GENERAL",
                    contextSummary: "Footer Talk to RMS enquiry",
                  })
                }
                className="rms-slide-btn inline-flex h-11 items-center gap-2 rounded-full bg-[#EAE5DC] px-6 text-xs font-semibold uppercase tracking-[0.16em] text-[#090D12] hover:bg-[#D6C6B0] cursor-pointer"
              >
                <span className="rms-slide-track">
                  <span className="rms-slide-primary">Talk to RMS</span>
                  <span className="rms-slide-clone" aria-hidden="true">
                    Talk to RMS
                  </span>
                </span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Navigation Columns */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#83B8B0]">
                Platform
              </p>
              <ul className="mt-4 space-y-3 text-sm text-[#A8B8C8]">
                <li>
                  <Link href="/" className="hover:text-[#EAE5DC] transition-colors">
                    Overview
                  </Link>
                </li>
                <li>
                  <Link href="/features" className="hover:text-[#EAE5DC] transition-colors">
                    Capabilities
                  </Link>
                </li>
                <li>
                  <Link href="/solutions" className="hover:text-[#EAE5DC] transition-colors">
                    Solutions
                  </Link>
                </li>
                <li>
                  <Link href="/pricing" className="hover:text-[#EAE5DC] transition-colors">
                    Pricing Packages
                  </Link>
                </li>
                <li>
                  <Link href="/demo" className="hover:text-[#EAE5DC] transition-colors">
                    Live Platform Demo
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#83B8B0]">
                Company
              </p>
              <ul className="mt-4 space-y-3 text-sm text-[#A8B8C8]">
                <li>
                  <Link href="/about" className="hover:text-[#EAE5DC] transition-colors">
                    About RMS
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="hover:text-[#EAE5DC] transition-colors">
                    Direct Sales Contact
                  </Link>
                </li>
                <li>
                  <Link href="/privacy" className="hover:text-[#EAE5DC] transition-colors">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="hover:text-[#EAE5DC] transition-colors">
                    Terms of Service
                  </Link>
                </li>
                <li>
                  <Link href="/admin/login" className="hover:text-[#EAE5DC] transition-colors">
                    Admin Portal
                  </Link>
                </li>
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#83B8B0]">
                Direct Channels
              </p>
              <div className="mt-4 space-y-3 text-sm text-[#A8B8C8]">
                {directEmail && (
                  <a
                    href={`mailto:${directEmail}`}
                    className="flex items-center gap-2 hover:text-[#EAE5DC]"
                  >
                    <Mail className="h-3.5 w-3.5 text-[#83B8B0]" />
                    <span className="truncate">{directEmail}</span>
                  </a>
                )}
                {company.phone && (
                  <a
                    href={`tel:${company.phone}`}
                    className="flex items-center gap-2 hover:text-[#EAE5DC]"
                  >
                    <Phone className="h-3.5 w-3.5 text-[#83B8B0]" />
                    <span>{company.phone}</span>
                  </a>
                )}
                {whatsappHref && (
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 hover:text-[#EAE5DC]"
                  >
                    <MessageCircle className="h-3.5 w-3.5 text-[#83B8B0]" />
                    <span>WhatsApp Desk</span>
                  </a>
                )}
                {company.address && (
                  <p className="flex items-start gap-2 text-xs leading-relaxed text-[#A8B8C8]/90">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D6C6B0]" />
                    <span>{company.address}</span>
                  </p>
                )}
                {!directEmail && !company.phone && !whatsappHref && !company.address && (
                  <p className="text-xs leading-relaxed text-[#A8B8C8]/80">
                    Every enquiry connects directly with the RMS team via our central advisory form.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Oversized Editorial Footer Wordmark */}
        <div className="mt-16 border-t border-[#EAE5DC]/10 pt-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <p className="font-serif text-[clamp(2.5rem,7vw,5.5rem)] leading-[0.88] tracking-tight text-[#EAE5DC]/12 select-none">
              THE INTELLIGENCE BEHIND SERVICE
            </p>
            <div className="flex flex-wrap items-center gap-5 text-xs text-[#A8B8C8]">
              {company.linkedinUrl && (
                <a
                  href={company.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#EAE5DC]"
                >
                  LinkedIn
                </a>
              )}
              {company.instagramUrl && (
                <a
                  href={company.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#EAE5DC]"
                >
                  Instagram
                </a>
              )}
              {company.twitterUrl && (
                <a
                  href={company.twitterUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#EAE5DC]"
                >
                  X / Twitter
                </a>
              )}
              {company.youtubeUrl && (
                <a
                  href={company.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#EAE5DC]"
                >
                  YouTube
                </a>
              )}
            </div>
          </div>
          <p className="mt-6 text-xs text-[#A8B8C8]/75">
            {company.copyrightText || "© 2026 RMS — Restaurant Management System."}
          </p>
        </div>
      </div>
    </footer>
  );
}
