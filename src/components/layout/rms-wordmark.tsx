import React from "react";

export function RmsWordmark({
  companyName = "RMS",
  compact = false,
}: {
  companyName?: string;
  compact?: boolean;
}) {
  return (
    <span className="inline-flex items-center gap-3">
      <svg
        width="30"
        height="30"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          x="1.5"
          y="1.5"
          width="29"
          height="29"
          rx="8"
          stroke="#EAE5DC"
          strokeOpacity="0.24"
          fill="#151D27"
        />
        <circle cx="16" cy="16" r="6.5" stroke="#83B8B0" strokeWidth="1.4" />
        <path
          d="M16 5.5V9.5M16 22.5V26.5M5.5 16H9.5M22.5 16H26.5"
          stroke="#D6C6B0"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
        <circle cx="16" cy="16" r="2" fill="#EAE5DC" />
      </svg>
      <span className="flex flex-col leading-none">
        <span className="font-serif text-xl tracking-[0.04em] text-[#EAE5DC]">
          {companyName}
        </span>
        {!compact && (
          <span className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.24em] text-[#A8B8C8]">
            Operating Intelligence
          </span>
        )}
      </span>
    </span>
  );
}
