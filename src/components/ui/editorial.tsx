"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { FeatureAvailability } from "@prisma/client";
import { cn } from "@/lib/utils";

gsap.registerPlugin(ScrollTrigger);

export function EditorialReveal({
  children,
  className,
  delay = 0,
  y = 28,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      el.style.opacity = "1";
      el.style.transform = "none";
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { opacity: 0, y },
        {
          opacity: 1,
          y: 0,
          duration: 0.85,
          delay,
          ease: "power3.out",
          scrollTrigger: {
            trigger: el,
            start: "top 88%",
            once: true,
          },
        },
      );
    }, el);

    return () => ctx.revert();
  }, [delay, y]);

  return (
    <div ref={ref} className={cn("will-change-transform", className)}>
      {children}
    </div>
  );
}

export function AvailabilityBadge({
  status,
  className,
}: {
  status: FeatureAvailability;
  className?: string;
}) {
  const styles: Record<FeatureAvailability, { label: string; cls: string; dot: string }> = {
    LIVE: {
      label: "Live in Platform",
      cls: "border-[#83B8B0]/35 bg-[#83B8B0]/10 text-[#83B8B0]",
      dot: "bg-[#83B8B0]",
    },
    BETA: {
      label: "Configurable / Beta",
      cls: "border-[#D6C6B0]/35 bg-[#D6C6B0]/10 text-[#D6C6B0]",
      dot: "bg-[#D6C6B0]",
    },
    UPCOMING: {
      label: "Upcoming / Custom Scope",
      cls: "border-[#A8B8C8]/25 bg-[#202B37]/60 text-[#A8B8C8]",
      dot: "bg-[#A8B8C8]",
    },
  };

  const s = styles[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em]",
        s.cls,
        className,
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", s.dot)} />
      {s.label}
    </span>
  );
}

export function SectionEyebrow({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <p
      className={cn(
        "font-mono text-[11px] uppercase tracking-[0.26em] text-[#83B8B0]",
        className,
      )}
    >
      {children}
    </p>
  );
}
