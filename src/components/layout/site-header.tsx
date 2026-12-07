"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { useContactModal } from "@/components/contact/contact-context";
import { RmsWordmark } from "./rms-wordmark";

const NAV_LINKS = [
  { href: "/features", label: "Features" },
  { href: "/solutions", label: "Solutions" },
  { href: "/pricing", label: "Pricing" },
  { href: "/demo", label: "Demo" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const { company, openContact } = useContactModal();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpenPath, setMenuOpenPath] = useState<string | null>(null);
  const menuOpen = menuOpenPath === pathname;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpenPath(null);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-40 transition-all duration-500 ${
          scrolled
            ? "border-b border-[#EAE5DC]/10 bg-[#090D12]/85 backdrop-blur-xl py-3.5"
            : "bg-gradient-to-b from-[#090D12]/85 to-transparent py-5"
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 sm:px-8">
          <Link href="/" className="group focus-visible:outline-none">
            <RmsWordmark companyName={company.companyName} />
          </Link>

          <nav
            aria-label="Primary Navigation"
            className="hidden items-center gap-7 lg:flex"
          >
            {NAV_LINKS.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative text-xs font-medium uppercase tracking-[0.18em] transition-colors ${
                    active
                      ? "text-[#EAE5DC]"
                      : "text-[#A8B8C8] hover:text-[#EAE5DC]"
                  }`}
                >
                  {item.label}
                  {active && (
                    <span className="absolute -bottom-1.5 left-0 right-0 h-px bg-[#83B8B0]" />
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() =>
                openContact({
                  source: "HOMEPAGE",
                  enquiryType: "GENERAL",
                  contextSummary: "Header consultation request",
                })
              }
              className="rms-slide-btn hidden h-10 items-center gap-2 rounded-full border border-[#EAE5DC]/25 bg-[#151D27]/90 px-5 text-xs font-semibold uppercase tracking-[0.16em] text-[#EAE5DC] transition-colors hover:border-[#83B8B0] hover:bg-[#202B37] sm:inline-flex cursor-pointer"
            >
              <span className="rms-slide-track">
                <span className="rms-slide-primary">Talk to RMS</span>
                <span className="rms-slide-clone" aria-hidden="true">
                  Talk to RMS
                </span>
              </span>
              <ArrowUpRight className="h-3.5 w-3.5 text-[#83B8B0]" />
            </button>

            <button
              type="button"
              onClick={() => setMenuOpenPath(pathname)}
              aria-label="Open navigation menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#EAE5DC]/20 bg-[#151D27] text-[#EAE5DC] lg:hidden cursor-pointer"
            >
              <Menu className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Full-screen Editorial Mobile Navigation Drawer */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-50 flex flex-col justify-between bg-[#090D12] px-6 py-6 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
        >
          <div className="flex items-center justify-between border-b border-[#EAE5DC]/10 pb-5">
            <Link href="/" onClick={() => setMenuOpenPath(null)}>
              <RmsWordmark companyName={company.companyName} />
            </Link>
            <button
              type="button"
              onClick={() => setMenuOpenPath(null)}
              aria-label="Close navigation menu"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#EAE5DC]/20 bg-[#151D27] text-[#EAE5DC] cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <nav className="my-auto flex flex-col gap-3 py-8">
            <Link
              href="/"
              onClick={() => setMenuOpenPath(null)}
              className="flex items-baseline justify-between border-b border-[#EAE5DC]/10 py-3 font-serif text-3xl text-[#EAE5DC]"
            >
              <span>Overview</span>
              <span className="font-mono text-xs text-[#A8B8C8]">00</span>
            </Link>
            {NAV_LINKS.map((item, idx) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpenPath(null)}
                className="flex items-baseline justify-between border-b border-[#EAE5DC]/10 py-3 font-serif text-3xl text-[#EAE5DC] hover:text-[#83B8B0]"
              >
                <span>{item.label}</span>
                <span className="font-mono text-xs text-[#A8B8C8]">
                  0{idx + 1}
                </span>
              </Link>
            ))}
          </nav>

          <div className="space-y-4 border-t border-[#EAE5DC]/10 pt-5">
            <button
              type="button"
              onClick={() => {
                setMenuOpenPath(null);
                openContact({
                  source: "HOMEPAGE",
                  enquiryType: "GENERAL",
                  contextSummary: "Mobile navigation consultation request",
                });
              }}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#EAE5DC] text-sm font-semibold text-[#090D12] cursor-pointer"
            >
              Talk to RMS
              <ArrowUpRight className="h-4 w-4" />
            </button>
            <p className="text-center font-mono text-[10px] uppercase tracking-[0.2em] text-[#A8B8C8]">
              Direct Sales & Guided Onboarding
            </p>
          </div>
        </div>
      )}
    </>
  );
}
