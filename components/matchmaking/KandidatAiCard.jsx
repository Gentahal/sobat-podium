import Link from "next/link";
import { ArrowUpRight, Quote, UserPlus } from "lucide-react";
import { formatRating } from "@/lib/api";
import Image from "next/image";

const FALLBACK_AVATAR ="images/profile/profile-1.png";

function scoreTone(score) {
  if (score >= 80) return { bar: "bg-emerald-500", text: "text-emerald-700", chip: "bg-emerald-50 border-emerald-200" };
  if (score >= 60) return { bar: "bg-[#D89201]", text: "text-[#8A5D00]", chip: "bg-amber-50 border-amber-200" };
  return { bar: "bg-gray-400", text: "text-gray-600", chip: "bg-gray-50 border-gray-200" };
}

// Kartu satu kandidat hasil rekomendasi AI: skor, alasan, dan tombol undang
export default function KandidatAiCard({ match, index, isAlternative, invited, onInvite }) {
  const { candidate } = match;
  const tone = scoreTone(match.matchScore);
  const isOpen = Boolean(candidate.openToCollaborate);
  const firstName = (candidate.name || "").split(" ")[0];

  return (
    <li>
      <article className="rounded-2xl border border-gray-100 hover:border-gray-200 p-4 transition-all">
        <div className="flex items-start gap-3">
          <div className="relative shrink-0">
            <div className="w-11 h-11 rounded-full overflow-hidden bg-amber-100">
              <Image
                src={candidate.avatarUrl || FALLBACK_AVATAR}
                alt={candidate.name}
                className="w-full h-full object-cover"
              />
            </div>
            {isOpen && (
              <span
                className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-available ring-2 ring-white animate-pulse"
                aria-label="Open to Collaborate"
              />
            )}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <Link
                  href={`/profil/${candidate.id}`}
                  className="text-sm font-bold text-dark hover:text-goldenrod transition-colors"
                >
                  <span className="text-gray-400 font-semibold mr-1">#{index + 1}</span>
                  {candidate.name}
                </Link>
                <div className="text-[11px] text-gray-500 truncate">
                  {candidate.major || "-"} • {candidate.faculty || "-"}
                  <span className="text-amber-500 font-bold ml-1">
                    ★ {formatRating(candidate.reputationScore)}
                  </span>
                </div>
              </div>
              <div
                className={`flex items-center gap-2 border rounded-full pl-2.5 pr-1 py-1 ${tone.chip}`}
                title="Skor kecocokan dari AI"
              >
                <span className={`text-[10px] font-bold ${tone.text}`}>
                  {isAlternative ? "Alternatif" : "Cocok"}
                </span>
                <div className="w-14 h-1.5 bg-white rounded-full overflow-hidden" aria-hidden="true">
                  <div className={`h-full ${tone.bar}`} style={{ width: `${match.matchScore}%` }} />
                </div>
                <span className={`text-[11px] font-extrabold ${tone.text} bg-white rounded-full px-1.5`}>
                  {match.matchScore}%
                </span>
              </div>
            </div>

            <div
              className={`mt-3 rounded-xl p-3 border ${
                isAlternative
                  ? "bg-gray-50 border-gray-200/80"
                  : "bg-[#FFF8E6] border-amber-100"
              }`}
            >
              <div
                className={`flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider mb-1 ${
                  isAlternative ? "text-gray-500" : "text-[#8A5D00]"
                }`}
              >
                <Quote className="w-3 h-3" aria-hidden="true" />
                {isAlternative ? "Catatan AI (Alternatif)" : `Kenapa ${firstName} cocok?`}
              </div>
              <p className="text-xs text-dark leading-relaxed">{match.reason}</p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 mt-3">
              {match.suggestedRole && (
                <span className="bg-dark text-white text-[10px] font-bold px-2.5 py-1 rounded-full">
                  {match.suggestedRole}
                </span>
              )}
              {match.highlights.map((h) => (
                <span
                  key={h}
                  className="bg-navajo text-dark text-[10px] font-bold px-2.5 py-1 rounded-full border border-amber-200/50"
                >
                  {h}
                </span>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row gap-2 mt-3">
              <button
                type="button"
                disabled={!isOpen || invited}
                onClick={() =>
                  onInvite?.(candidate, {
                    role: match.suggestedRole,
                    note: match.inviteNote,
                  })
                }
                className={`flex-1 font-bold text-xs py-2.5 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 disabled:cursor-default ${
                  invited
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                    : isOpen
                    ? isAlternative
                      ? "bg-white hover:bg-gray-50 text-dark border border-gray-300"
                      : "bg-goldenrod hover:bg-amber text-dark shadow-2xs"
                    : "bg-gray-100 text-gray-400"
                }`}
              >
                <UserPlus className="w-3.5 h-3.5" aria-hidden="true" />
                {invited
                  ? "Undangan Terkirim ✓"
                  : isOpen
                  ? `Undang ${firstName} ke Tim`
                  : "Sedang Tidak Tersedia"}
              </button>
              <Link
                href={`/profil/${candidate.id}`}
                className="sm:w-auto inline-flex items-center justify-center gap-1 text-xs font-semibold text-dark border border-gray-200 hover:bg-gray-50 px-4 py-2.5 rounded-xl transition-colors"
              >
                Lihat Profil <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </article>
    </li>
  );
}
