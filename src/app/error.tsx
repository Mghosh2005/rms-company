"use client";

import React, { useEffect } from "react";
import Link from "next/link";

export default function GlobalRouteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("RMS Route Error Boundary:", error.digest || error.message);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#090D12] px-6 py-24 text-center text-[#EAE5DC]">
      <p className="font-mono text-xs uppercase tracking-[0.25em] text-[#D6C6B0]">
        Service Interruption
      </p>
      <h1 className="mt-4 max-w-2xl font-serif text-4xl tracking-tight sm:text-5xl">
        Something interrupted this view.
      </h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-[#A8B8C8]">
        Retry loading the page or reach our team directly through the contact desk.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="inline-flex h-11 items-center rounded-full bg-[#EAE5DC] px-6 text-xs font-semibold uppercase tracking-[0.16em] text-[#090D12] hover:bg-[#D6C6B0] cursor-pointer"
        >
          Retry View
        </button>
        <Link
          href="/"
          className="inline-flex h-11 items-center rounded-full border border-[#EAE5DC]/25 bg-[#151D27] px-6 text-xs font-semibold uppercase tracking-[0.16em] text-[#EAE5DC] hover:border-[#83B8B0]"
        >
          Return Home
        </Link>
      </div>
    </div>
  );
}
