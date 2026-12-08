import Link from "next/link";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#090D12] px-6 py-24 text-center text-[#EAE5DC]">
      <p className="font-mono text-xs uppercase tracking-[0.25em] text-[#83B8B0]">
        404 · Page Not Found
      </p>
      <h1 className="mt-4 max-w-2xl font-serif text-5xl tracking-tight sm:text-6xl">
        This page stepped off the floor plan.
      </h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-[#A8B8C8]">
        The route you requested could not be found. Return to the RMS homepage or contact our advisory team directly.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="inline-flex h-11 items-center rounded-full bg-[#EAE5DC] px-6 text-xs font-semibold uppercase tracking-[0.16em] text-[#090D12] hover:bg-[#D6C6B0]"
        >
          Back to Homepage
        </Link>
        <Link
          href="/contact"
          className="inline-flex h-11 items-center rounded-full border border-[#EAE5DC]/25 bg-[#151D27] px-6 text-xs font-semibold uppercase tracking-[0.16em] text-[#EAE5DC] hover:border-[#83B8B0]"
        >
          Talk to RMS
        </Link>
      </div>
    </div>
  );
}
