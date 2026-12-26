import { Check } from "lucide-react";
import { SORT_OPTIONS } from "@/components/matchmaking/konstanta";

// Judul direktori, pilihan urutan, dan tombol Open to Collaborate
export default function DirektoriHeader({
  selectedFaculty,
  selectedRoles,
  searchQuery,
  activeSort,
  onSortChange,
  totalText,
  openOnly,
  onToggleOpenOnly,
}) {
  return (
    <div className="pt-2">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <h3 className="text-lg font-extrabold text-dark">Direktori Kolaborator Unggulan</h3>
          <p className="text-xs text-gray-500">
            Fakultas: <strong className="text-goldenrod">{selectedFaculty}</strong> | Peran: <strong className="text-goldenrod">{selectedRoles.join(", ")}</strong> {searchQuery && `| Pencarian: "${searchQuery}"`}
          </p>
        </div>

        {/* sorting urutan */}
        <div className="flex items-center gap-2.5">
          <span className="text-xs font-medium text-gray-500">Urutkan:</span>
          <div className="bg-white border border-gray-200 p-1 rounded-full flex items-center text-xs font-semibold shadow-2xs">
            {SORT_OPTIONS.map((sortOption) => {
              const isActive = activeSort === sortOption;
              return (
                <button
                  key={sortOption}
                  type="button"
                  onClick={() => onSortChange(sortOption)}
                  className={`px-4 py-2 rounded-full transition-all cursor-pointer text-center leading-tight ${
                    isActive
                      ? "bg-dark text-white font-bold shadow-xs"
                      : "text-gray-700 hover:text-black font-medium"
                  }`}
                >
                  {sortOption}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 mb-4">
        <div className="inline-flex items-center gap-1.5 bg-[#E6F9F0] text-available border border-[#A7F3D0] text-xs font-semibold px-3 py-1.5 rounded-full">
          <span>🟢</span> {totalText} Mahasiswa Ditemukan
        </div>
        <button
          type="button"
          onClick={onToggleOpenOnly}
          className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full border transition-all cursor-pointer ${
            openOnly
              ? "bg-dark text-white border-dark"
              : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50"
          }`}
        >
          {openOnly && <Check className="w-3.5 h-3.5" />}
          Hanya Open to Collaborate
        </button>
      </div>
    </div>
  );
}
