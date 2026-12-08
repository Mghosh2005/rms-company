export default function AdminLoadingSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-8 w-64 rounded-xl bg-[#202B37]" />
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div key={idx} className="h-24 rounded-2xl bg-[#151D27]" />
        ))}
      </div>
      <div className="h-80 rounded-2xl bg-[#151D27]/70" />
    </div>
  );
}
