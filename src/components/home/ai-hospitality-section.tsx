"use client";

import React from "react";
import { ArrowUpRight, Bot, LineChart, MessageSquare, PhoneIncoming } from "lucide-react";
import { AvailabilityBadge, EditorialReveal, SectionEyebrow } from "@/components/ui/editorial";
import { DeviceFrame } from "@/components/ui/device-frame";
import { useContactModal } from "@/components/contact/contact-context";
import type { ResolvedSection } from "@/lib/cms";

export function AiHospitalitySection({ section }: { section?: ResolvedSection }) {
  const { openContact } = useContactModal();
  if (section && !section.isVisible) return null;

  return (
    <section
      id="ai-hospitality"
      className="relative border-t border-[#EAE5DC]/10 bg-[#151D27] py-20 sm:py-28 lg:py-36"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <EditorialReveal className="max-w-4xl">
          <SectionEyebrow>
            {section?.eyebrow || "04 · AI-Powered Hospitality"}
          </SectionEyebrow>
          <h2 className="mt-4 font-serif text-4xl leading-[0.98] tracking-tight text-[#EAE5DC] sm:text-5xl lg:text-6xl">
            {section?.headline ||
              "NOT JUST SOFTWARE. A MORE INTELLIGENT WAY TO OPERATE."}
          </h2>
          <p className="mt-5 text-base leading-relaxed text-[#A8B8C8]">
            {section?.subheadline ||
              "RMS pairs real-time operational automation that is live today with configurable AI communication channels tailored to each venue."}
          </p>
        </EditorialReveal>

        {/* Three Editorial Pillars */}
        <div className="mt-14 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Pillar 1: AI Voice Receptionist (Transparently marked Upcoming / Configurable) */}
          <EditorialReveal className="flex flex-col justify-between rounded-3xl border border-[#EAE5DC]/12 bg-[#090D12]/80 p-7">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[#A8B8C8]/25 bg-[#202B37] text-[#D6C6B0]">
                  <PhoneIncoming className="h-4 w-4" />
                </span>
                <AvailabilityBadge status="UPCOMING" />
              </div>

              <h3 className="mt-6 font-serif text-3xl text-[#EAE5DC]">
                AI Voice Receptionist
              </h3>
              <p className="mt-2 text-xs font-mono uppercase tracking-[0.14em] text-[#A8B8C8]">
                Custom Telephony Integration (Twilio / Vapi / LiveKit)
              </p>

              <ul className="mt-5 space-y-2.5 text-sm text-[#A8B8C8]">
                <li className="flex gap-2.5">
                  <span className="text-[#D6C6B0]">—</span>
                  <span>Designed to handle incoming restaurant calls during rush hours</span>
                </li>
                <li className="flex gap-2.5">
                  <span className="text-[#D6C6B0]">—</span>
                  <span>Answers supported hours, location, and availability questions</span>
                </li>
                <li className="flex gap-2.5">
                  <span className="text-[#D6C6B0]">—</span>
                  <span>Captures reservation enquiries, party sizes, and guest details</span>
                </li>
                <li className="flex gap-2.5">
                  <span className="text-[#D6C6B0]">—</span>
                  <span>Logs advance preorder requests and routes to restaurant confirmation</span>
                </li>
              </ul>
            </div>

            <button
              type="button"
              onClick={() =>
                openContact({
                  source: "HOMEPAGE",
                  enquiryType: "FEATURE",
                  features: ["AI Voice Receptionist"],
                  contextSummary: "AI Voice Receptionist scope enquiry",
                })
              }
              className="mt-8 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#D6C6B0] hover:text-[#EAE5DC] cursor-pointer"
            >
              Scope Voice Integration with RMS
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </EditorialReveal>

          {/* Pillar 2: WhatsApp Automation */}
          <EditorialReveal
            delay={0.08}
            className="flex flex-col justify-between rounded-3xl border border-[#83B8B0]/30 bg-[#090D12] p-7"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[#83B8B0]/35 bg-[#83B8B0]/10 text-[#83B8B0]">
                  <MessageSquare className="h-4 w-4" />
                </span>
                <AvailabilityBadge status="LIVE" />
              </div>

              <h3 className="mt-6 font-serif text-3xl text-[#EAE5DC]">
                WhatsApp Automation
              </h3>
              <p className="mt-2 text-xs font-mono uppercase tracking-[0.14em] text-[#83B8B0]">
                Live in Sandbox · Meta Cloud API Ready
              </p>

              <ul className="mt-5 space-y-2.5 text-sm text-[#A8B8C8]">
                <li className="flex gap-2.5">
                  <span className="text-[#83B8B0]">—</span>
                  <span>Deterministic WhatsApp reservation booking & waitlist cascade</span>
                </li>
                <li className="flex gap-2.5">
                  <span className="text-[#83B8B0]">—</span>
                  <span>Pre-booking confirmation pings & automatic no-show table release</span>
                </li>
                <li className="flex gap-2.5">
                  <span className="text-[#83B8B0]">—</span>
                  <span>Next-morning dining check-ins & owner review recovery loops</span>
                </li>
                <li className="flex gap-2.5">
                  <span className="text-[#83B8B0]">—</span>
                  <span>Targeted win-back & quiet-day promotional broadcasts where configured</span>
                </li>
              </ul>
            </div>

            <button
              type="button"
              onClick={() =>
                openContact({
                  source: "HOMEPAGE",
                  enquiryType: "FEATURE",
                  features: ["WhatsApp Automation"],
                  contextSummary: "WhatsApp Automation enquiry",
                })
              }
              className="mt-8 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#83B8B0] hover:text-[#EAE5DC] cursor-pointer"
            >
              Discuss WhatsApp Workflows
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </EditorialReveal>

          {/* Pillar 3: Intelligent Operations */}
          <EditorialReveal
            delay={0.16}
            className="flex flex-col justify-between rounded-3xl border border-[#EAE5DC]/12 bg-[#090D12]/80 p-7"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[#83B8B0]/35 bg-[#83B8B0]/10 text-[#83B8B0]">
                  <LineChart className="h-4 w-4" />
                </span>
                <AvailabilityBadge status="LIVE" />
              </div>

              <h3 className="mt-6 font-serif text-3xl text-[#EAE5DC]">
                Intelligent Operations
              </h3>
              <p className="mt-2 text-xs font-mono uppercase tracking-[0.14em] text-[#83B8B0]">
                Live Across Owner & Back-Office Engines
              </p>

              <ul className="mt-5 space-y-2.5 text-sm text-[#A8B8C8]">
                <li className="flex gap-2.5">
                  <span className="text-[#83B8B0]">—</span>
                  <span>Automated 7:00 AM Morning Brief executive summaries</span>
                </li>
                <li className="flex gap-2.5">
                  <span className="text-[#83B8B0]">—</span>
                  <span>Channel revenue telemetry & daypart cover dip detection</span>
                </li>
                <li className="flex gap-2.5">
                  <span className="text-[#83B8B0]">—</span>
                  <span>Recipe BOM ingredient deduction & low-stock supplier PO drafts</span>
                </li>
                <li className="flex gap-2.5">
                  <span className="text-[#83B8B0]">—</span>
                  <span>Automated standby shift cover matching on staff sick calls</span>
                </li>
              </ul>
            </div>

            <button
              type="button"
              onClick={() =>
                openContact({
                  source: "HOMEPAGE",
                  enquiryType: "FEATURE",
                  features: ["Business Analytics", "Recipe-Linked Inventory"],
                  contextSummary: "Intelligent Operations enquiry",
                })
              }
              className="mt-8 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#83B8B0] hover:text-[#EAE5DC] cursor-pointer"
            >
              Talk to RMS About Automation
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </EditorialReveal>
        </div>

        {/* Genuine Live Console Screenshot Preview */}
        <EditorialReveal delay={0.12} className="mt-14">
          <div className="grid grid-cols-1 items-center gap-8 rounded-3xl border border-[#EAE5DC]/12 bg-[#090D12] p-6 sm:p-10 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-4">
              <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-[#83B8B0]">
                <Bot className="h-4 w-4" />
                Human-in-the-Loop Autopilot
              </div>
              <h3 className="font-serif text-3xl text-[#EAE5DC]">
                Full override control on every AI rule.
              </h3>
              <p className="text-sm leading-relaxed text-[#A8B8C8]">
                Pause autopilot on any individual guest thread, require manual approval for promos or QR orders, and switch seamlessly between Sandbox Mode and Meta Cloud API.
              </p>
            </div>
            <div className="lg:col-span-8">
              <DeviceFrame
                src="/screenshots/ai-whatsapp-settings.png"
                alt="RMS AI Autopilot and WhatsApp Cloud Settings"
                variant="desktop"
              />
            </div>
          </div>
        </EditorialReveal>
      </div>
    </section>
  );
}
