export default function SkeletonCard() {
  return (
    <div className="bg-white rounded-2xl border border-[#E5E7EB] shadow-sm overflow-hidden animate-pulse">
      <div className="p-4 pb-3 flex items-start justify-between gap-2">
        <div className="h-6 w-20 rounded-full bg-[#F3F4F6]"></div>
        <div className="h-6 w-24 rounded-full bg-[#F3F4F6]"></div>
      </div>
      <div className="px-4 pb-3 space-y-3">
        <div className="h-5 w-3/4 rounded bg-[#F3F4F6]"></div>
        <div className="h-4 w-1/2 rounded bg-[#F3F4F6]"></div>
        <div className="flex gap-2 mt-3">
          <div className="h-6 w-16 rounded-full bg-[#F3F4F6]"></div>
          <div className="h-6 w-20 rounded-full bg-[#F3F4F6]"></div>
          <div className="h-6 w-14 rounded-full bg-[#F3F4F6]"></div>
        </div>
      </div>
      <div className="px-4 py-3 border-t border-[#E5E7EB] flex items-center justify-between">
        <div className="h-4 w-28 rounded bg-[#F3F4F6]"></div>
        <div className="h-8 w-24 rounded-full bg-[#F3F4F6]"></div>
      </div>
    </div>
  );
}
