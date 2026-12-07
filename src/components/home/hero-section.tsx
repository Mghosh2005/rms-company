"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowDown, ArrowRight, ArrowUpRight, Play } from "lucide-react";
import { trackAnalyticsEvent } from "@/lib/analytics";
import { useContactModal } from "@/components/contact/contact-context";
import type { ResolvedSection } from "@/lib/cms";

gsap.registerPlugin(ScrollTrigger);

export function HeroSection({ section }: { section?: ResolvedSection }) {
  const { openContact } = useContactModal();
  const rootRef = useRef<HTMLElement | null>(null);
  const bgRef = useRef<HTMLDivElement | null>(null);

  const eyebrow = section?.eyebrow || "RMS · Hospitality Operating Intelligence";
  const headline =
    section?.headline || "THE INTELLIGENCE BEHIND EVERY GREAT SERVICE.";
  const subheadline =
    section?.subheadline ||
    "One intelligent platform connecting every part of your food business — from the first customer interaction to the final business insight.";
  const mediaUrl = section?.mediaUrl || "/images/interior-dining.png";
  const mediaAlt =
    section?.mediaAlt || "Warm evening contemporary restaurant service floor";

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".hero-reveal-line",
        { yPercent: 110, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 1.05,
          stagger: 0.1,
          ease: "power4.out",
          delay: 0.08,
        },
      );

      gsap.fromTo(
        ".hero-fade-in",
        { y: 20, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.9,
          stagger: 0.1,
          ease: "power3.out",
          delay: 0.35,
        },
      );

      if (bgRef.current && window.innerWidth >= 768) {
        gsap.to(bgRef.current, {
          yPercent: 14,
          scale: 1.06,
          ease: "none",
          scrollTrigger: {
            trigger: root,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
      }
    }, root);

    return () => ctx.revert();
  }, []);

  const words = headline.split(" ");
  const splitIdx = Math.ceil(words.length / 2);
  const firstLine = words.slice(0, splitIdx).join(" ");
  const secondLine = words.slice(splitIdx).join(" ");

  return (
    <section
      ref={rootRef}
      className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden bg-[#090D12] pt-28 pb-12 sm:pt-32 sm:pb-14"
    >
      {/* Atmospheric Layered Background */}
      <div
        ref={bgRef}
        className="pointer-events-none absolute inset-0 scale-105 will-change-transform"
        aria-hidden="true"
      >
        <Image
          src={mediaUrl}
          alt={mediaAlt}
          fill
          priority
          sizes="100vw"
          className="object-cover object-center opacity-55 brightness-[0.68] contrast-[1.12] saturate-[0.75]"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#090D12] via-[#090D12]/55 to-[#090D12]" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#090D12] via-[#090D12]/55 to-transparent" />
        {/* Subtle Muted Teal + Warm Beige radial horizon glow */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 72% 28%, rgba(131,184,176,0.14), transparent 46%), radial-gradient(circle at 24% 72%, rgba(214,198,176,0.11), transparent 48%)",
          }}
        />
      </div>

      {/* Upper Editorial Meta Strip */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 sm:px-8">
        <div className="hero-fade-in flex flex-wrap items-center justify-between gap-4 border-b border-[#EAE5DC]/10 pb-5">
          <p className="font-mono text-[11px] uppercase tracking-[0.26em] text-[#83B8B0]">
            {eyebrow}
          </p>
          <p className="hidden font-mono text-[11px] uppercase tracking-[0.2em] text-[#A8B8C8]/80 md:block">
            Restaurants · Cafés · Food Trucks · Culinary Groups
          </p>
        </div>
      </div>

      {/* Center Display Statement */}
      <div className="relative z-10 mx-auto my-auto w-full max-w-7xl px-5 py-12 sm:px-8 lg:py-16">
        <div className="max-w-5xl">
          <h1 className="font-serif text-[clamp(2.8rem,7.2vw,6.4rem)] leading-[0.94] tracking-[-0.025em] text-[#EAE5DC]">
            <span className="block overflow-hidden pb-1">
              <span className="hero-reveal-line block">{firstLine}</span>
            </span>
            <span className="block overflow-hidden pb-2">
              <span className="hero-reveal-line block italic text-[#D6C6B0]">
                {secondLine}
              </span>
            </span>
          </h1>

          <div className="hero-fade-in mt-8 grid grid-cols-1 gap-8 border-t border-[#EAE5DC]/12 pt-8 lg:grid-cols-12 lg:items-end">
            <p className="text-base leading-relaxed text-[#A8B8C8] sm:text-lg lg:col-span-5">
              {subheadline}
            </p>

            <div className="flex flex-wrap items-center gap-3 lg:col-span-7 lg:justify-end">
              <a
                href="#transformation"
                onClick={() =>
                  trackAnalyticsEvent({
                    event: "homepage_cta_click",
                    source: "HOMEPAGE",
                    label: "Explore RMS",
                  })
                }
                className="rms-slide-btn inline-flex h-12 items-center gap-2 rounded-full border border-[#EAE5DC]/25 bg-[#151D27]/90 px-5 text-xs font-semibold uppercase tracking-[0.16em] text-[#EAE5DC] hover:border-[#83B8B0]"
              >
                <span className="rms-slide-track">
                  <span className="rms-slide-primary">
                    {section?.ctaPrimaryLabel || "Explore RMS"}
                  </span>
                  <span className="rms-slide-clone" aria-hidden="true">
                    {section?.ctaPrimaryLabel || "Explore RMS"}
                  </span>
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-[#83B8B0]" />
              </a>

              <Link
                href="/demo"
                onClick={() =>
                  trackAnalyticsEvent({
                    event: "homepage_cta_click",
                    source: "HOMEPAGE",
                    label: "Experience the Platform",
                  })
                }
                className="inline-flex h-12 items-center gap-2 rounded-full border border-[#EAE5DC]/15 bg-[#090D12]/70 px-5 text-xs font-semibold uppercase tracking-[0.16em] text-[#D6C6B0] transition-colors hover:border-[#D6C6B0]/60 hover:text-[#EAE5DC]"
              >
                <Play className="h-3.5 w-3.5 text-[#D6C6B0]" />
                Experience the Platform
              </Link>

              <button
                type="button"
                onClick={() =>
                  openContact({
                    source: "HOMEPAGE",
                    enquiryType: "GENERAL",
                    contextSummary: "Homepage Hero — Talk to RMS",
                  })
                }
                className="rms-slide-btn inline-flex h-12 items-center gap-2 rounded-full bg-[#EAE5DC] px-6 text-xs font-semibold uppercase tracking-[0.16em] text-[#090D12] hover:bg-[#D6C6B0] cursor-pointer"
              >
                <span className="rms-slide-track">
                  <span className="rms-slide-primary">
                    {section?.ctaSecondaryLabel || "Talk to RMS"}
                  </span>
                  <span className="rms-slide-clone" aria-hidden="true">
                    {section?.ctaSecondaryLabel || "Talk to RMS"}
                  </span>
                </span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Scroll Cue */}
      <div className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between px-5 sm:px-8">
        <a
          href="#reality"
          className="hero-fade-in group inline-flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.22em] text-[#A8B8C8] hover:text-[#EAE5DC]"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[#EAE5DC]/20 transition-colors group-hover:border-[#83B8B0]">
            <ArrowDown className="h-3.5 w-3.5 animate-bounce text-[#83B8B0]" />
          </span>
          Scroll to explore
        </a>
        <p className="hero-fade-in font-mono text-[10px] uppercase tracking-[0.22em] text-[#A8B8C8]/60">
          Direct Sales · Personal Onboarding
        </p>
      </div>
    </section>
  );
}
