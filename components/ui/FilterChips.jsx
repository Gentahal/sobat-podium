import { filterOptions } from "@/data/competitionData"; // Sesuaikan path alias

export default function FilterChips({
  activeFilter,
  onFilterChange,
  options = filterOptions,
  counts = {},
}) {
  return (
    <div className="flex flex-wrap items-center gap-2.5 mb-2">
      {options.map((option) => {
        const isUrgent = option.includes("Mendesak");
        const isActive = activeFilter === option;

        let btnClass =
          "bg-white border border-[#E5E7EB] text-[#6B7280] hover:border-[#D89201] hover:text-[#D89201]";

        if (isActive) {
          btnClass = "bg-[#D89201] border-[#D89201] text-[#0C0C20]";
        } else if (isUrgent) {
          btnClass =
            "bg-[#FEF2F2] border-[#FEE2E2] text-[#DC2626] hover:bg-[#FEE2E2]";
        }

        return (
          <button
            key={option}
            onClick={() => onFilterChange(option)}
            className={`px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${btnClass}`}
          >
            {isUrgent && <span aria-hidden="true">🔥</span>}
            {option}
            {typeof counts[option] === "number" && (
              <span className="opacity-60">({counts[option]})</span>
            )}
          </button>
        );
      })}
    </div>
  );
}