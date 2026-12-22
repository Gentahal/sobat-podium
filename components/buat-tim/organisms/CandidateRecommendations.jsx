import React from "react";
import Link from "next/link";
import { Sparkles, ArrowUpRight, X } from "lucide-react";
import CandidateCard from "../molecules/CandidateCard";

/**
 * CandidateRecommendations Organism Component
 * Displays vetted algorithmic candidate matches ready for instant invites.
 */
export default function CandidateRecommendations({
  candidates = [
    {
      id: 1,
      name: "Farhan Rizky",
      avatar:
        "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=120&auto=format&fit=crop&q=80",
      major: "Teknik Elektro",
      role: "Hacker",
      ratingText: "4.9 (8 Lomba Selesai)",
      metricText: "Tingkat Komitmen 99%",
      metricType: "commitment",
    },
    {
      id: 2,
      name: "Sarah Nabila",
      avatar:
        "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=120&auto=format&fit=crop&q=80",
      major: "Manajemen",
      role: "Hustler",
      ratingText: "4.9 (Juara 2 Business Plan)",
      metricText: "Respon < 15 Mnt",
      metricType: "response",
    },
  ],
  onInviteCandidate,
  totalMatched,
  activeRoleLabel,
  onClearRoleFilter,
  className = "",
}) {
  const remaining =
    typeof totalMatched === "number"
      ? Math.max(0, totalMatched - candidates.length)
      : null;

  return (
    <section
      aria-label="Rekomendasi Kandidat"
      className={`bg-white rounded-3xl border border-gray-200/90 shadow-sm p-5 sm:p-6 space-y-4 ${className}`}
    >
      {/* Header */}
      <div>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-full bg-emerald-100 flex items-center justify-center shrink-0">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
            </div>
            <h3 className="text-sm sm:text-base font-bold text-gray-900 tracking-tight">
              Rekomendasi Kandidat Cocok
            </h3>
          </div>
          {/* Active green status indicator */}
          <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#10B981]" />
          </span>
        </div>
        <p className="text-xs text-gray-500 mt-1">
          Kandidat terverifikasi reputasi bebas free-rider.
        </p>
        {activeRoleLabel && (
          <div className="mt-2.5 flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FEDC8A]/60 border border-[#D89201]/40 text-[#0C0C20] text-[11px] font-semibold">
              Filter peran: {activeRoleLabel}
              {onClearRoleFilter && (
                <button
                  type="button"
                  onClick={onClearRoleFilter}
                  aria-label={`Hapus filter peran ${activeRoleLabel}`}
                  className="p-0.5 rounded-full hover:bg-[#D89201]/20 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D89201]"
                >
                  <X className="w-3 h-3" aria-hidden="true" />
                </button>
              )}
            </span>
          </div>
        )}
      </div>

      {/* Candidate List */}
      <div className="space-y-3">
        {candidates.map((cand) => (
          <CandidateCard
            key={cand.id || cand.name}
            {...cand}
            onInvite={onInviteCandidate}
          />
        ))}
      </div>

      {/* Card Footer Link */}
      <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-xs">
        <span className="text-gray-500">Ingin eksplor lebih banyak rekan?</span>
        <Link
          href="/matchmaking"
          className="font-bold text-gray-900 hover:text-[#D89201] inline-flex items-center gap-0.5 transition-colors cursor-pointer"
        >
          {remaining && remaining > 0
            ? `Lihat ${remaining} Kandidat Lainnya`
            : "Eksplor di Matchmaking"}
          <ArrowUpRight className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}

