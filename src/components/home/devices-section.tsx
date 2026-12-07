"use client";

import React, { useState } from "react";
import { Monitor, Smartphone, Tablet } from "lucide-react";
import { EditorialReveal, SectionEyebrow } from "@/components/ui/editorial";
import { DeviceFrame } from "@/components/ui/device-frame";

const INTERFACES = [
  {
    id: "storefront",
    label: "Customer Ordering Website",
    device: "Desktop / Web",
    icon: Monitor,
    src: "/screenshots/guest-storefront-desktop.png",
    alt: "RMS Direct Customer Ordering Web Storefront",
    variant: "desktop" as const,
    summary:
      "Commission-free direct web ordering supporting pickup, delivery, and live order tracking.",
  },
  {
    id: "qr-menu",
    label: "QR Menu & Ordering",
    device: "Guest Smartphone",
    icon: Smartphone,
    src: "/screenshots/qr-ordering-mobile.png",
    alt: "RMS Mobile QR Menu and Ordering",
    variant: "phone" as const,
    summary:
      "Cryptographically signed table QR menu with instant modifiers and live item status.",
  },
  {
    id: "waiter",
    label: "Waiter Mobile App",
    device: "Installable PWA",
    icon: Smartphone,
    src: "/screenshots/waiter-pos-mobile.png",
    alt: "RMS Waiter Mobile POS PWA",
    variant: "phone" as const,
    summary:
      "Pocket floor POS with offline draft persistence, table transfers, and ready alerts.",
  },
  {
    id: "kds",
    label: "Kitchen Touchpad",
    device: "Station Tablet / KDS",
    icon: Tablet,
    src: "/screenshots/kds-kitchen.png",
    alt: "RMS Kitchen Display System",
    variant: "tablet" as const,
    summary:
      "Dedicated prep queues routed by culinary station with rush indicators and thermal KOT printing.",
  },
  {
    id: "manager",
    label: "Manager Dashboard",
    device: "Operations Desk",
    icon: Monitor,
    src: "/screenshots/manager-desk.png",
    alt: "RMS Manager Operations Desk",
    variant: "desktop" as const,
    summary:
      "Real-time dining room occupancy, live staff attendance, and permission-scoped service oversight.",
  },
  {
    id: "owner",
    label: "Owner Dashboard",
    device: "Executive Command",
    icon: Monitor,
    src: "/screenshots/owner-dashboard.png",
    alt: "RMS Owner Morning Brief Dashboard",
    variant: "desktop" as const,
    summary:
      "Daily Morning Brief, channel revenue telemetry, module health, and one-tap owner approvals.",
  },
];

export function DevicesSection() {
  const [activeId, setActiveId] = useState(INTERFACES[0].id);
  const current = INTERFACES.find((item) => item.id === activeId) ?? INTERFACES[0];

  return (
    <section
      id="devices"
      className="relative border-t border-[#EAE5DC]/10 bg-[#090D12] py-20 sm:py-28 lg:py-36"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <EditorialReveal className="max-w-3xl">
          <SectionEyebrow>07 · Connected Devices & Interfaces</SectionEyebrow>
          <h2 className="mt-4 font-serif text-4xl leading-[0.98] tracking-tight text-[#EAE5DC] sm:text-5xl lg:text-6xl">
            SIX SURFACES. ZERO FRICTION BETWEEN THEM.
          </h2>
          <p className="mt-5 text-base leading-relaxed text-[#A8B8C8]">
            Every role works inside an interface crafted for its environment — all synchronized to the same live PostgreSQL core.
          </p>
        </EditorialReveal>

        {/* Interactive Selector Strip */}
        <div className="mt-10 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          {INTERFACES.map((item) => {
            const Icon = item.icon;
            const active = item.id === current.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveId(item.id)}
                className={`flex flex-col items-start rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                  active
                    ? "border-[#83B8B0] bg-[#202B37] text-[#EAE5DC]"
                    : "border-[#EAE5DC]/10 bg-[#151D27]/60 text-[#A8B8C8] hover:border-[#EAE5DC]/30 hover:text-[#EAE5DC]"
                }`}
              >
                <Icon
                  className={`h-4 w-4 ${
                    active ? "text-[#83B8B0]" : "text-[#A8B8C8]/70"
                  }`}
                />
                <span className="mt-3 text-xs font-semibold leading-snug">
                  {item.label}
                </span>
                <span className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#A8B8C8]/70">
                  {item.device}
                </span>
              </button>
            );
          })}
        </div>

        {/* Active Stage */}
        <div className="mt-8 rounded-3xl border border-[#EAE5DC]/12 bg-[#151D27]/55 p-6 sm:p-10">
          <div className="mb-8 flex flex-col justify-between gap-4 border-b border-[#EAE5DC]/10 pb-6 md:flex-row md:items-end">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#83B8B0]">
                {current.device}
              </p>
              <h3 className="mt-1 font-serif text-3xl text-[#EAE5DC] sm:text-4xl">
                {current.label}
              </h3>
            </div>
            <p className="max-w-lg text-sm leading-relaxed text-[#A8B8C8]">
              {current.summary}
            </p>
          </div>

          <div className="flex justify-center">
            <DeviceFrame
              src={current.src}
              alt={current.alt}
              variant={current.variant}
              className={
                current.variant === "phone"
                  ? "max-w-[310px]"
                  : current.variant === "tablet"
                    ? "max-w-4xl"
                    : "max-w-5xl"
              }
            />
          </div>
        </div>
      </div>
    </section>
  );
}
