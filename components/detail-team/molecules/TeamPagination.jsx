import { ChevronLeft, ChevronRight } from "lucide-react";
import Button from "../atoms/Button";

export default function TeamPagination({
  currentCount = 6,
  totalCount = 320,
  currentPage = 1,
  onPageChange,
}) {
  return (
    <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4 bg-white border border-[#E5E7EB] rounded-2xl p-4 shadow-sm">
      <p className="text-xs text-[#6B7280] font-medium">
        Menampilkan <span className="font-bold text-[#0C0C20]">{currentCount}</span> dari{" "}
        <span className="font-bold text-[#0C0C20]">{totalCount}</span> Mahasiswa
        Terverifikasi
      </p>

      <div className="flex items-center gap-1 text-sm font-bold">
        <button
          aria-label="Previous page"
          onClick={() => onPageChange && onPageChange(currentPage - 1)}
          className="w-8 h-8 flex items-center justify-center rounded-lg border border-[#E5E7EB] text-[#9CA3AF] hover:bg-gray-50 cursor-pointer transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <Button
          variant="pagination"
          isActive={currentPage === 1}
          onClick={() => onPageChange && onPageChange(1)}
        >
          1
        </Button>

        <Button
          variant="pagination"
          isActive={currentPage === 2}
          onClick={() => onPageChange && onPageChange(2)}
        >
          2
        </Button>

        <Button
          variant="pagination"
          isActive={currentPage === 3}
          onClick={() => onPageChange && onPageChange(3)}
        >
          3
        </Button>

        <span className="w-8 h-8 flex items-center justify-center text-[#9CA3AF]">
          ..
        </span>

        <Button
          variant="pagination"
          isActive={currentPage === 12}
          onClick={() => onPageChange && onPageChange(12)}
        >
          12
        </Button>

        <button
          aria-label="Next page"
          onClick={() => onPageChange && onPageChange(currentPage + 1)}
          className="w-8 h-8 flex items-center justify-center rounded-lg border border-[#E5E7EB] text-[#0C0C20] hover:bg-gray-50 cursor-pointer transition-colors"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
