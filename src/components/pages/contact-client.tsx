"use client";

import React from "react";
import { Clock, ExternalLink, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { formatWhatsAppHref } from "@/lib/validation";
import { SectionEyebrow } from "@/components/ui/editorial";
import { EnquiryForm } from "@/components/contact/enquiry-form";
import { useContactModal } from "@/components/contact/contact-context";

export function ContactClient() {
  const { company, plans } = useContactModal();

  const whatsappHref = formatWhatsAppHref(
    company.whatsappNumber,
    company.whatsappDefaultMessage,
  );

  const hasConfiguredChannel = Boolean(
    company.companyEmail ||
      company.salesEmail ||
      company.supportEmail ||
      company.phone ||
      whatsappHref ||
      company.address ||
      company.workingHours ||
      company.linkedinUrl ||
      company.instagramUrl ||
      company.twitterUrl ||
      company.youtubeUrl,
  );

  return (
    <div className="bg-[#090D12] pt-32 pb-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="max-w-4xl border-b border-[#EAE5DC]/10 pb-12">
          <SectionEyebrow>Direct Advisory & Sales</SectionEyebrow>
          <h1 className="mt-4 font-serif text-4xl leading-[0.96] tracking-tight text-[#EAE5DC] sm:text-6xl lg:text-7xl">
            SPEAK DIRECTLY WITH THE RMS TEAM.
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#A8B8C8] sm:text-lg">
            Every restaurant, café, food truck, and hospitality group connects with our team directly for product walkthroughs, custom pricing quotations, and guided deployment.
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Left: Dynamic Company Settings (Hides any unconfigured fields) */}
          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-3xl border border-[#EAE5DC]/12 bg-[#151D27]/70 p-7 space-y-6">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#83B8B0]">
                  How RMS Engages
                </p>
                <p className="mt-2 text-sm leading-relaxed text-[#A8B8C8]">
                  Submitting the enquiry form logs your requirements directly in our central advisory CRM. An RMS team member reviews your setup and reaches out personally to discuss pricing, workflow scope, and a live demonstration.
                </p>
              </div>

              {hasConfiguredChannel && (
                <div className="space-y-4 border-t border-[#EAE5DC]/10 pt-5">
                  <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#D6C6B0]">
                    Configured Company Channels
                  </p>

                  {company.salesEmail && (
                    <a
                      href={`mailto:${company.salesEmail}`}
                      className="flex items-center gap-3 text-sm text-[#EAE5DC] hover:text-[#83B8B0]"
                    >
                      <Mail className="h-4 w-4 shrink-0 text-[#83B8B0]" />
                      <div>
                        <span className="block text-[10px] font-mono uppercase tracking-[0.14em] text-[#A8B8C8]">
                          Sales Email
                        </span>
                        <span>{company.salesEmail}</span>
                      </div>
                    </a>
                  )}

                  {company.companyEmail && company.companyEmail !== company.salesEmail && (
                    <a
                      href={`mailto:${company.companyEmail}`}
                      className="flex items-center gap-3 text-sm text-[#EAE5DC] hover:text-[#83B8B0]"
                    >
                      <Mail className="h-4 w-4 shrink-0 text-[#83B8B0]" />
                      <div>
                        <span className="block text-[10px] font-mono uppercase tracking-[0.14em] text-[#A8B8C8]">
                          Company Email
                        </span>
                        <span>{company.companyEmail}</span>
                      </div>
                    </a>
                  )}

                  {company.supportEmail && (
                    <a
                      href={`mailto:${company.supportEmail}`}
                      className="flex items-center gap-3 text-sm text-[#EAE5DC] hover:text-[#83B8B0]"
                    >
                      <Mail className="h-4 w-4 shrink-0 text-[#83B8B0]" />
                      <div>
                        <span className="block text-[10px] font-mono uppercase tracking-[0.14em] text-[#A8B8C8]">
                          Support Email
                        </span>
                        <span>{company.supportEmail}</span>
                      </div>
                    </a>
                  )}

                  {company.phone && (
                    <a
                      href={`tel:${company.phone}`}
                      className="flex items-center gap-3 text-sm text-[#EAE5DC] hover:text-[#83B8B0]"
                    >
                      <Phone className="h-4 w-4 shrink-0 text-[#83B8B0]" />
                      <div>
                        <span className="block text-[10px] font-mono uppercase tracking-[0.14em] text-[#A8B8C8]">
                          Phone
                        </span>
                        <span>{company.phone}</span>
                      </div>
                    </a>
                  )}

                  {whatsappHref && (
                    <a
                      href={whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full border border-[#83B8B0]/35 bg-[#090D12] px-4 py-2 text-xs font-medium text-[#EAE5DC] hover:border-[#83B8B0]"
                    >
                      <MessageCircle className="h-3.5 w-3.5 text-[#83B8B0]" />
                      Message on WhatsApp
                      <ExternalLink className="h-3 w-3 text-[#A8B8C8]" />
                    </a>
                  )}

                  {company.address && (
                    <div className="flex items-start gap-3 text-sm text-[#A8B8C8]">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#D6C6B0]" />
                      <div>
                        <p>{company.address}</p>
                        {company.mapUrl && (
                          <a
                            href={company.mapUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-1 inline-flex items-center gap-1 text-xs text-[#83B8B0] hover:underline"
                          >
                            View location map <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                    </div>
                  )}

                  {company.workingHours && (
                    <div className="flex items-center gap-3 text-sm text-[#A8B8C8]">
                      <Clock className="h-4 w-4 shrink-0 text-[#D6C6B0]" />
                      <span>{company.workingHours}</span>
                    </div>
                  )}
                </div>
              )}

              {(company.linkedinUrl ||
                company.instagramUrl ||
                company.twitterUrl ||
                company.youtubeUrl) && (
                <div className="border-t border-[#EAE5DC]/10 pt-5">
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#A8B8C8]">
                    Social Profiles
                  </p>
                  <div className="mt-3 flex flex-wrap gap-3 text-xs">
                    {company.linkedinUrl && (
                      <a
                        href={company.linkedinUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-full border border-[#EAE5DC]/15 px-3 py-1.5 text-[#EAE5DC] hover:border-[#83B8B0]"
                      >
                        LinkedIn
                      </a>
                    )}
                    {company.instagramUrl && (
                      <a
                        href={company.instagramUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-full border border-[#EAE5DC]/15 px-3 py-1.5 text-[#EAE5DC] hover:border-[#83B8B0]"
                      >
                        Instagram
                      </a>
                    )}
                    {company.twitterUrl && (
                      <a
                        href={company.twitterUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-full border border-[#EAE5DC]/15 px-3 py-1.5 text-[#EAE5DC] hover:border-[#83B8B0]"
                      >
                        X / Twitter
                      </a>
                    )}
                    {company.youtubeUrl && (
                      <a
                        href={company.youtubeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-full border border-[#EAE5DC]/15 px-3 py-1.5 text-[#EAE5DC] hover:border-[#83B8B0]"
                      >
                        YouTube
                      </a>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right: Centralized Enquiry Form */}
          <div className="rounded-3xl border border-[#EAE5DC]/14 bg-[#151D27]/85 p-6 sm:p-8 lg:col-span-7">
            <h2 className="font-serif text-3xl text-[#EAE5DC]">
              Send an enquiry to RMS
            </h2>
            <p className="mt-2 text-sm text-[#A8B8C8]">
              Complete the fields below and our sales team will connect with you directly.
            </p>
            <div className="mt-6">
              <EnquiryForm
                company={company}
                plans={plans}
                preset={{ source: "CONTACT", enquiryType: "GENERAL" }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
