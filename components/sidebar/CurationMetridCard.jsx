import { ArrowRight, UserPlus } from "lucide-react";
import { METRICS } from "@/data/competitionData"; // Ambil data dari file terpisah

/**
 * `values` opsional menimpa angka METRICS statis berdasarkan label, mis.
 * { "Lomba Aktif Terverifikasi": "12" } — diisi dari data API.
 */
export default function CurationMetricsCard({
  onExplore,
  status = "loaded",
  values = {},
}) {
  return (
    <section className="bg-white rounded-3xl border border-[#E5E7EB] shadow-sm p-5 sm:p-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-[#F3F4F6] px-3 py-1 text-[11px] font-semibold text-[#0C0C20]">
          <span aria-hidden="true">📊</span> Metrik Kurasi Lomba
        </span>

        {/* Dynamic Status Indicator */}
        {status === "loading" && (
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#D89201]">
            <span className="size-2 rounded-full bg-[#D89201] animate-pulse" />
            Syncing...
          </span>
        )}
        {status === "error" && (
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#9CA3AF]">
            <span className="size-2 rounded-full bg-[#9CA3AF]" />
            Data Offline
          </span>
        )}
        {status === "loaded" && (
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#10B981]">
            <span className="size-2 rounded-full bg-[#10B981] motion-safe:animate-pulse" />
            Live Sync
          </span>
        )}
      </div>
      <p className="mt-3 text-xs sm:text-sm text-[#6B7280]">
        Update Real-time Portal Kampus &amp; Puspresnas
      </p>

      {/* Metrics List */}
      <ul className="mt-5 space-y-3">
        {METRICS.map(
          ({
            value,
            label,
            Icon,
            iconClass,
            Trail,
            trailClass,
            urgent,
            badge,
          }) => (
            <li
              key={label}
              className={`flex items-center gap-4 rounded-xl border p-3.5 ${
                urgent
                  ? "border-[#DC2626]/25 bg-[#FEE2E2]"
                  : "border-[#E5E7EB] bg-[#F3F4F6]"
              } ${status === "loading" ? "animate-pulse opacity-60" : ""}`}
            >
              <span
                className={`grid size-12 shrink-0 place-items-center rounded-full border bg-white ${
                  urgent ? "border-[#DC2626]/25" : "border-[#E5E7EB]"
                } ${iconClass}`}
              >
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <div
                  className={`text-2xl font-bold leading-none ${
                    urgent ? "text-[#DC2626]" : "text-[#0C0C20]"
                  }`}
                >
                  {status === "loading" ? "-" : values[label] ?? value}
                </div>
                <div
                  className={`mt-1 text-xs font-medium ${
                    urgent ? "text-[#DC2626]" : "text-[#6B7280]"
                  }`}
                >
                  {label}
                </div>
              </div>
              {badge ? (
                <span className="shrink-0 rounded-full bg-[#DC2626] px-2.5 py-1 text-[11px] font-bold text-white">
                  {badge}
                </span>
              ) : (
                <Trail
                  className={`size-5 shrink-0 ${trailClass}`}
                  aria-hidden="true"
                />
              )}
            </li>
          ),
        )}
      </ul>

      <hr className="my-5 border-[#E5E7EB]" />

      {/* Bypass Social Anxiety Box */}
      <div className="rounded-2xl border border-[#D89201]/30 bg-[#FEDC8A]/80 p-5">
        <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[#0C0C20]">
          <UserPlus className="size-4" aria-hidden="true" />
          Bypass Social Anxiety
        </div>
        <h3 className="mt-3 text-lg font-bold leading-snug text-[#0C0C20]">
          Punya Ide tapi Belum Punya Formasi Tim?
        </h3>
        <p className="mt-2 max-w-xs text-sm leading-relaxed text-[#0C0C20]/80">
          Temukan mahasiswa lintas fakultas dengan skill terverifikasi &amp;
          bebas canggung via matchmaking.
        </p>
        <button
          type="button"
          onClick={onExplore}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-[#0C0C20] px-4 py-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#D89201] cursor-pointer"
        >
          Eksplor Direktori Mahasiswa
          <ArrowRight className="size-4" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
