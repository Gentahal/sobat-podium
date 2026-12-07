import React from "react";
import { ArrowRight, Code2, Megaphone, ShieldCheck } from "lucide-react";
import Badge from "../atoms/Badge";
import Button from "../atoms/Button";
import Avatar from "../atoms/Avatar";

/**
 * DarkHeroSection Organism Component
 * The top dark formation card highlighting target team members,
 * competition urgency, protection guarantee, and publish CTA.
 */
export default function DarkHeroSection({
  onPublish,
  badgeText = "Gemastik XVII - Sisa 2 Hari",
  teamSizeLabel = "Target 3 Orang",
  publishLabel = "Publikasikan",
  leader = {
    name: "Daniartha Wiku",
    major: "DKV",
    role: "Hipster (UI)",
    avatar:
      "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=120&auto=format&fit=crop&q=80",
  },
  className = "",
}) {
  return (
    <section
      aria-label="Formasi Tim"
      className={`bg-[#0C0C20] rounded-3xl p-6 sm:p-7 text-white shadow-xl relative overflow-hidden border border-gray-800/60 ${className}`}
    >
      {/* Background ambient glow effect */}
      <div className="absolute top-0 right-0 -mr-20 -mt-20 w-72 h-72 rounded-full bg-[#D89201]/10 blur-3xl pointer-events-none" />

      {/* Top Urgent/Deadline Badge */}
      <div className="flex items-center">
        <Badge variant="trophy">{badgeText}</Badge>
      </div>

      {/* Headline & Arrow */}
      <div className="mt-4">
        <h1 className="text-xl sm:text-2xl lg:text-[26px] font-black tracking-tight text-white leading-tight uppercase">
          Bentuk Tim Solid Bebas Free-Rider
        </h1>
        <ArrowRight className="w-5 h-5 text-white mt-1 stroke-[2.5]" />
      </div>

      {/* Description */}
      <p className="text-xs sm:text-sm text-gray-300/80 mt-2.5 max-w-xl leading-relaxed">
        Verifikasi rekam jejak, bagi peran proporsional, dan kunci komitmen anggota
        lomba dengan sistem kontrak pintar SobatPodium.
      </p>

      {/* Formation Section */}
      <div className="mt-6">
        <h3 className="text-[11px] font-semibold text-gray-400 tracking-wider mb-2.5 uppercase select-none">
          Formasi Anggota ({teamSizeLabel}):
        </h3>

        {/* Formation 3-Slot Grid */}
        <div className="border border-dashed border-gray-700/80 rounded-2xl p-2.5 sm:p-3 grid grid-cols-1 sm:grid-cols-3 gap-3 bg-white/[0.02]">
          {/* Slot 1: Ketua Tim (Filled) */}
          <div className="bg-[#181830] border border-gray-700/80 rounded-xl p-3 flex items-center gap-3 shadow-inner">
            <Avatar
              src={leader.avatar}
              alt={leader.name}
              size={40}
              isOnline={true}
              className="shrink-0"
            />
            <div className="min-w-0 flex-1">
              <span className="inline-block text-[9px] font-bold text-[#FEDC8A] bg-[#FEDC8A]/15 px-1.5 py-0.5 rounded tracking-wide uppercase">
                Ketua Tim
              </span>
              <p className="text-xs font-bold text-white truncate mt-0.5">
                {leader.name}
              </p>
              <p className="text-[10px] text-gray-400 truncate">
                {leader.major} • {leader.role}
              </p>
            </div>
          </div>

          {/* Slot 2: Hacker (Open) */}
          <div className="border border-dashed border-gray-700/90 rounded-xl p-3 flex items-center gap-3 bg-[#111124]/40 hover:border-gray-500 transition-colors">
            <div className="w-10 h-10 rounded-lg bg-gray-800/80 border border-gray-700/70 flex items-center justify-center text-gray-400 shrink-0">
              <Code2 className="w-5 h-5 text-gray-300" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-gray-200 truncate">
                + Butuh Hacker D
              </p>
              <p className="text-[10px] text-gray-400 truncate">
                Frontend / Backend
              </p>
            </div>
          </div>

          {/* Slot 3: Hustler (Open) */}
          <div className="border border-dashed border-gray-700/90 rounded-xl p-3 flex items-center gap-3 bg-[#111124]/40 hover:border-gray-500 transition-colors">
            <div className="w-10 h-10 rounded-lg bg-gray-800/80 border border-gray-700/70 flex items-center justify-center text-gray-400 shrink-0">
              <Megaphone className="w-5 h-5 text-gray-300" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-gray-200 truncate">
                + Butuh Hustler
              </p>
              <p className="text-[10px] text-gray-400 truncate">
                Pitch Deck & Riset
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Guarantee & CTA */}
      <div className="mt-6 pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-gray-800/60">
        <div className="flex items-center gap-2 text-gray-300 text-xs">
          <ShieldCheck className="w-4 h-4 text-[#FEDC8A] shrink-0" />
          <span className="text-[11px] sm:text-xs">
            Diproteksi dengan Sistem Review Rekan Bebas Bias
          </span>
        </div>

        <Button
          variant="primary"
          size="lg"
          onClick={onPublish}
          className="w-full sm:w-auto px-8 py-3 text-sm font-bold shadow-md hover:shadow-lg transition-transform"
        >
          {publishLabel}
        </Button>
      </div>
    </section>
  );
}

