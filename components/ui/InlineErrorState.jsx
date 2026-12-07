export default function InlineErrorState({ onRetry, message }) {
  return (
    <div className="bg-white rounded-3xl border border-[#E5E7EB] shadow-sm p-10 text-center flex flex-col items-center justify-center py-16 col-span-1 md:col-span-2">
      <div className="w-16 h-16 rounded-full bg-[#FEE2E2] flex items-center justify-center mb-5">
        <svg
          className="w-8 h-8 text-[#DC2626]"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M18.364 5.636a9 9 0 00-12.728 0m1.414 1.414a7 7 0 00-9.9 0m1.414 1.414a5 5 0 00-7.07 0m1.414 1.414a3 3 0 00-4.242 0"
          />
        </svg>
      </div>
      <h3 className="text-xl font-bold text-[#0C0C20] mb-2">
        Gagal Memuat Daftar Lomba
      </h3>
      <p className="text-sm text-[#6B7280] max-w-md mx-auto mb-8 leading-relaxed">
        {message || "Terjadi kendala saat menyinkronkan data kompetisi"} dari{" "}
        <code className="text-[#DC2626]">GET /api/lomba</code>. Mohon pastikan
        server backend berjalan atau coba muat ulang.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <button
          onClick={onRetry}
          className="bg-[#D89201] hover:bg-[#FEC008] text-[#0C0C20] font-bold py-2.5 px-6 rounded-full text-sm flex items-center gap-2 transition-colors cursor-pointer"
        >
          <span>↻</span> Coba Muat Ulang
        </button>
        <button className="bg-white hover:bg-gray-50 border border-[#E5E7EB] text-[#0C0C20] font-bold py-2.5 px-6 rounded-full text-sm flex items-center gap-2 transition-colors cursor-pointer">
          <span>⚑</span> Laporkan Kendala
        </button>
      </div>
    </div>
  );
}
