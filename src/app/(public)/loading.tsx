export default function PublicLoadingSkeleton() {
  return (
    <div className="min-h-screen bg-[#090D12] pt-32 pb-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 space-y-8 animate-pulse">
        <div className="h-3 w-40 rounded-full bg-[#202B37]" />
        <div className="h-14 max-w-2xl rounded-2xl bg-[#151D27]" />
        <div className="h-6 max-w-xl rounded-xl bg-[#151D27]/70" />
        <div className="grid grid-cols-1 gap-6 pt-8 md:grid-cols-3">
          <div className="h-72 rounded-3xl bg-[#151D27]/60" />
          <div className="h-72 rounded-3xl bg-[#151D27]/60" />
          <div className="h-72 rounded-3xl bg-[#151D27]/60" />
        </div>
      </div>
    </div>
  );
}
