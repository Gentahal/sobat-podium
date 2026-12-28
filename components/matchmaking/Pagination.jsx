import { ChevronLeft, ChevronRight } from "lucide-react";

// Tombol pindah halaman direktori
export default function Pagination({
  page,
  totalPages,
  shownCount,
  total,
  onPageChange,
}) {
  const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <div className="bg-white rounded-2xl p-4 border border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-sm mt-6">
      <span className="text-xs text-gray-500 font-medium">
        Menampilkan <strong className="text-dark">{shownCount}</strong> dari <strong className="text-dark">{total}</strong> Mahasiswa Terverifikasi
      </span>

      <div className="flex items-center gap-1">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="w-8 h-8 rounded-lg border border-gray-200 flex items-center justify-center text-gray-400 hover:bg-gray-50 disabled:opacity-40 cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        {pageNumbers.map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => onPageChange(n)}
            className={
              n === page
                ? "w-8 h-8 rounded-lg bg-goldenrod text-dark font-bold text-xs flex items-center justify-center shadow-2xs"
                : "w-8 h-8 rounded-lg border border-gray-200 text-gray-700 font-medium text-xs flex items-center justify-center hover:bg-gray-50 cursor-pointer"
            }
          >
            {n}
          </button>
        ))}
        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="w-8 h-8 rounded-lg border border-gray-200 flex items-center justify-center text-gray-700 hover:bg-gray-50 disabled:opacity-40 cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
