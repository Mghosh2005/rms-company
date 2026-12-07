import React from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

export function DeviceFrame({
  src,
  alt,
  variant = "desktop",
  caption,
  priority = false,
  className,
}: {
  src: string;
  alt: string;
  variant?: "desktop" | "tablet" | "phone";
  caption?: string;
  priority?: boolean;
  className?: string;
}) {
  if (variant === "phone") {
    return (
      <figure className={cn("group relative mx-auto w-full max-w-[300px]", className)}>
        <div className="relative rounded-[2.25rem] border border-[#EAE5DC]/18 bg-[#151D27] p-2.5 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.85)] transition-transform duration-500 group-hover:-translate-y-1">
          <div className="mx-auto mb-2 h-1.5 w-14 rounded-full bg-[#202B37]" />
          <div className="relative aspect-[430/880] overflow-hidden rounded-[1.65rem] border border-[#EAE5DC]/10 bg-[#090D12]">
            <Image
              src={src}
              alt={alt}
              fill
              priority={priority}
              loading={priority ? undefined : "eager"}
              sizes="(max-width: 640px) 280px, 300px"
              className="object-cover object-top"
            />
          </div>
        </div>
        {caption && (
          <figcaption className="mt-3 text-center font-mono text-[11px] tracking-[0.14em] text-[#A8B8C8]">
            {caption}
          </figcaption>
        )}
      </figure>
    );
  }

  if (variant === "tablet") {
    return (
      <figure className={cn("group relative w-full", className)}>
        <div className="relative rounded-[1.5rem] border border-[#EAE5DC]/18 bg-[#151D27] p-3 shadow-[0_30px_90px_-25px_rgba(0,0,0,0.85)] transition-transform duration-500 group-hover:-translate-y-1">
          <div className="relative aspect-[16/10] overflow-hidden rounded-xl border border-[#EAE5DC]/10 bg-[#090D12]">
            <Image
              src={src}
              alt={alt}
              fill
              priority={priority}
              loading={priority ? undefined : "eager"}
              sizes="(max-width: 768px) 100vw, 720px"
              className="object-cover object-top"
            />
          </div>
        </div>
        {caption && (
          <figcaption className="mt-3 font-mono text-[11px] tracking-[0.14em] text-[#A8B8C8]">
            {caption}
          </figcaption>
        )}
      </figure>
    );
  }

  return (
    <figure className={cn("group relative w-full", className)}>
      <div className="relative overflow-hidden rounded-2xl border border-[#EAE5DC]/16 bg-[#151D27] shadow-[0_35px_95px_-25px_rgba(0,0,0,0.9)] transition-all duration-500 group-hover:border-[#83B8B0]/35">
        <div className="flex items-center justify-between border-b border-[#EAE5DC]/10 bg-[#090D12]/80 px-4 py-2.5">
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#EAE5DC]/20" />
            <span className="h-2 w-2 rounded-full bg-[#EAE5DC]/20" />
            <span className="h-2 w-2 rounded-full bg-[#83B8B0]/55" />
          </div>
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#A8B8C8]/70">
            RMS Live Platform Interface
          </span>
          <span className="w-8" />
        </div>
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#090D12]">
          <Image
            src={src}
            alt={alt}
            fill
            priority={priority}
            loading={priority ? undefined : "eager"}
            sizes="(max-width: 768px) 100vw, (max-width: 1280px) 80vw, 960px"
            className="object-cover object-top"
          />
        </div>
      </div>
      {caption && (
        <figcaption className="mt-3 font-mono text-[11px] tracking-[0.14em] text-[#A8B8C8]">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
