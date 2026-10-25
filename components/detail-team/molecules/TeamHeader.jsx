import Badge from "../atoms/Badge";
import Button from "../atoms/Button";

export default function TeamHeader({
  title = "Mahasiswa Siap Diajak",
  totalAvailable = "18 Tersedia",
  filters = ["Semua", "Hipster", "Hacker", "Hustler"],
  activeFilter = "Semua",
  onFilterChange,
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
      {/* Title & Available Count */}
      <div className="flex items-center gap-3">
        <h2 className="text-xl font-bold text-[#0C0C20]">{title}</h2>
        {totalAvailable && (
          <Badge variant="counter">{totalAvailable}</Badge>
        )}
      </div>

      {/* Role Filter Tabs */}
      <div className="flex bg-[#F3F4F6] p-1 rounded-full overflow-x-auto snap-x hide-scrollbar">
        {filters.map((f) => (
          <Button
            key={f}
            variant="tab"
            isActive={activeFilter === f}
            onClick={() => onFilterChange && onFilterChange(f)}
          >
            {f}
          </Button>
        ))}
      </div>
    </div>
  );
}
