import Link from "next/link";
import { formatDate, getCountdownLabel } from "@/lib/api";

/** Hero lomba prioritas. `competition` = objek lomba dari GET /lomba (deadline terdekat). */
export default function BentoCard({ competition, interestedCount }) {
  if (!competition) {
    return (
      <section className="lg:col-span-8 bg-[#0C0C20] rounded-[28px] p-7 sm:p-9 md:p-10 shadow-lg relative overflow-hidden animate-pulse">
        <div className="h-7 w-72 rounded-full bg-white/10 mb-6" />
        <div className="h-10 w-3/4 rounded-xl bg-white/10 mb-4" />
        <div className="h-4 w-full rounded bg-white/10 mb-2" />
        <div className="h-4 w-2/3 rounded bg-white/10" />
      </section>
    );
  }

  return (
    <section className="lg:col-span-8 bg-[#0C0C20] rounded-[28px] p-7 sm:p-9 md:p-10 flex flex-col justify-between shadow-lg relative overflow-hidden">
      {/* Subtle radial ambient glow */}
      <div className="absolute -top-24 -right-24 w-80 h-80 bg-[#D89201]/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10">
        {/* Top Row: Badges */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          {/* Top Category Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#1A1A32] border border-[#D89201]/40 text-[#FEDC8A] text-xs font-semibold tracking-wide">
            <span>🏆</span> KOMPETISI PRIORITAS UTAMA •{" "}
            {competition.organizer?.toUpperCase()}
          </div>

          {/* Urgency Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FEE2E2] border border-[#DC2626] text-[#DC2626] font-bold text-xs">
            <span>⏰ 🔥</span> {getCountdownLabel(competition)}! Ditutup{" "}
            {formatDate(competition.deadline)}
          </div>
        </div>

        {/* Main Headline */}
        <h1 className="text-2xl sm:text-3xl md:text-[40px] font-extrabold tracking-tight text-white leading-tight mb-2">
          {competition.title?.toUpperCase()}
        </h1>

        {/* Arrow */}
        <div className="text-white text-xl mb-6">→</div>

        {/* Subtitle Paragraph */}
        <p className="text-gray-300 text-sm md:text-[15px] leading-relaxed mb-8 max-w-3xl">
          {competition.description} Butuh formasi {competition.teamSizeMin}–
          {competition.teamSizeMax} orang lintas fakultas sebelum batas waktu
          ditutup.
        </p>

        {/* Divider */}
        <hr className="border-[#2D2D4D] mb-6" />

        {/* Bottom Action Row */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          {/* Left: Avatar Stack + Active Indicator */}
          <div className="flex items-center gap-4">
            <div className="flex -space-x-3 overflow-hidden">
              <div className="flex items-center justify-center h-10 w-10 rounded-full ring-2 ring-[#0C0C20] bg-[#D89201] text-[#0C0C20] text-xs font-bold z-30">
                DI
              </div>
              <div className="flex items-center justify-center h-10 w-10 rounded-full ring-2 ring-[#0C0C20] bg-[#FEC008] text-[#0C0C20] text-xs font-bold z-20">
                SI
              </div>
              <div className="flex items-center justify-center h-10 w-10 rounded-full ring-2 ring-[#0C0C20] bg-[#F3F4F6] text-[#0C0C20] text-xs font-bold z-10">
                RA
              </div>
            </div>

            <div className="text-xs text-white leading-snug max-w-[180px]">
              <span className="font-bold text-[#FEDC8A]">
                {typeof interestedCount === "number" ? interestedCount : "-"}{" "}
                Mahasiswa
              </span>{" "}
              Open to Collaborate Siap Diajak
            </div>
          </div>

          {/* Middle: Rulebook Link */}
          <div className="hidden md:block">
            <a
              href={competition.registrationUrl || "#"}
              target="_blank"
              rel="noopener noreferrer"
              className="text-white text-sm font-medium underline underline-offset-4 decoration-white/50 hover:decoration-white transition-colors text-center inline-block leading-snug"
            >
              Buka Halaman Resmi
              <br />
              (Pendaftaran Lomba)
            </a>
          </div>

          {/* Right: CTA Button */}
          <Link
            href={`/competition/${competition.id}`}
            className="w-full md:w-auto bg-[#D89201] hover:bg-[#FEC008] text-[#0C0C20] font-bold py-3 px-6 rounded-full text-sm transition-colors inline-flex justify-center items-center gap-2 cursor-pointer"
          >
            Detail & Cari Tim ↗
          </Link>

          {/* Mobile Only: Rulebook Link (ditampilkan di bawah tombol pada layar kecil) */}
          <div className="block md:hidden w-full text-center mt-2">
            <a
              href={competition.registrationUrl || "#"}
              target="_blank"
              rel="noopener noreferrer"
              className="text-white text-xs font-medium underline underline-offset-4 decoration-white/50 hover:decoration-white transition-colors"
            >
              Buka Halaman Resmi (Pendaftaran Lomba)
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
