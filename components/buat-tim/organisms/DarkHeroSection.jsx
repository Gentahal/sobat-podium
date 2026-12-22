import React from "react";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Code2,
  Megaphone,
  ShieldCheck,
  UserPlus,
} from "lucide-react";
import Badge from "../atoms/Badge";
import Button from "../atoms/Button";
import Avatar from "../atoms/Avatar";

const FALLBACK_AVATAR =
  "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=120&auto=format&fit=crop&q=80";

const ROLE_ICONS = {
  hacker: Code2,
  hustler: Megaphone,
};

/**
 * DarkHeroSection Organism Component
 * The top dark formation card highlighting dynamic team slots
 * (leader, accepted/filled, pending, open role click-to-filter),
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
    avatar: FALLBACK_AVATAR,
  },
  slots,
  activeRoleFilter = null,
  onSelectOpenSlot,
  className = "",
}) {
  const renderedSlots =
    Array.isArray(slots) && slots.length > 0
      ? slots
      : [
          {
            id: "leader",
            status: "leader",
            name: leader.name,
            major: leader.major,
            role: leader.role,
            avatar: leader.avatar,
          },
          {
            id: "open-hacker-0",
            status: "open",
            roleKey: "hacker",
            label: "+ Butuh Hacker",
            subtitle: "Frontend / Backend",
          },
          {
            id: "open-hustler-1",
            status: "open",
            roleKey: "hustler",
            label: "+ Butuh Hustler",
            subtitle: "Pitch Deck & Riset",
          },
        ];

  const gridColsClass =
    renderedSlots.length === 1
      ? "grid-cols-1"
      : renderedSlots.length === 2 || renderedSlots.length === 4
      ? "grid-cols-1 sm:grid-cols-2"
      : "grid-cols-1 sm:grid-cols-3";

  return (
    <section
      aria-label="Formasi Tim"
      className={`bg-[#0C0C20] rounded-3xl p-6 sm:p-7 text-white shadow-xl relative overflow-clip border border-gray-800/60 ${className}`}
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
        <ArrowRight className="w-5 h-5 text-white mt-1 stroke-[2.5]" aria-hidden="true" />
      </div>

      {/* Description */}
      <p className="text-xs sm:text-sm text-gray-300/80 mt-2.5 max-w-xl leading-relaxed">
        Verifikasi rekam jejak, bagi peran proporsional, dan kunci komitmen anggota
        lomba dengan sistem kontrak pintar SobatPodium.
      </p>

      {/* Formation Section */}
      <div className="mt-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
          <h3 className="text-[11px] font-semibold text-gray-400 tracking-wider uppercase select-none">
            Formasi Anggota ({teamSizeLabel}):
          </h3>
          <span className="text-[11px] text-gray-400">
            Klik slot kosong untuk filter kandidat
          </span>
        </div>

        {/* Dynamic Formation Slot Grid */}
        <div
          className={`border border-dashed border-gray-700/80 rounded-2xl p-2.5 sm:p-3 grid ${gridColsClass} gap-3 bg-white/[0.02]`}
        >
          {renderedSlots.map((slot) => {
            if (slot.status === "open") {
              const RoleIcon = ROLE_ICONS[slot.roleKey] || UserPlus;
              const isActive =
                Boolean(slot.roleKey) && activeRoleFilter === slot.roleKey;
              return (
                <button
                  key={slot.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => onSelectOpenSlot?.(slot.roleKey)}
                  className={`text-left rounded-xl p-3 flex items-center gap-3 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FEC008] focus-visible:ring-offset-1 focus-visible:ring-offset-[#0C0C20] ${
                    isActive
                      ? "border border-[#D89201] bg-[#D89201]/15 ring-1 ring-[#D89201]/50"
                      : "border border-dashed border-gray-700/90 bg-[#111124]/40 hover:border-[#D89201]/70 hover:bg-[#181830]"
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-lg border flex items-center justify-center shrink-0 ${
                      isActive
                        ? "bg-[#D89201]/25 border-[#D89201] text-[#FEDC8A]"
                        : "bg-gray-800/80 border-gray-700/70 text-gray-300"
                    }`}
                  >
                    <RoleIcon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1.5">
                      <p className="text-xs font-bold text-gray-100 truncate">
                        {slot.label}
                      </p>
                      {isActive && (
                        <span className="shrink-0 text-[9px] font-bold text-[#0C0C20] bg-[#FEC008] px-1.5 py-0.5 rounded uppercase">
                          Aktif
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] text-gray-400 truncate">
                      {slot.subtitle}
                    </p>
                  </div>
                </button>
              );
            }

            const isLeader = slot.status === "leader";
            const isFilled = slot.status === "filled";
            const cardStyle = isLeader
              ? "bg-[#181830] border border-gray-700/80 shadow-inner"
              : isFilled
              ? "bg-[#122620]/70 border border-emerald-500/40"
              : "bg-[#221A10]/60 border border-dashed border-amber-400/50";

            return (
              <div
                key={slot.id}
                className={`rounded-xl p-3 flex items-center gap-3 ${cardStyle}`}
              >
                <Avatar
                  src={slot.avatar || FALLBACK_AVATAR}
                  alt={slot.name}
                  size={40}
                  isOnline={isLeader || isFilled}
                  className="shrink-0"
                />
                <div className="min-w-0 flex-1">
                  {isLeader ? (
                    <span className="inline-block text-[9px] font-bold text-[#FEDC8A] bg-[#FEDC8A]/15 px-1.5 py-0.5 rounded tracking-wide uppercase">
                      Ketua Tim
                    </span>
                  ) : isFilled ? (
                    <span className="inline-flex items-center gap-1 text-[9px] font-bold text-emerald-300 bg-emerald-500/15 px-1.5 py-0.5 rounded tracking-wide uppercase">
                      <CheckCircle2 className="w-2.5 h-2.5" aria-hidden="true" />
                      Terisi
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[9px] font-bold text-amber-300 bg-amber-500/15 px-1.5 py-0.5 rounded tracking-wide uppercase">
                      <Clock className="w-2.5 h-2.5" aria-hidden="true" />
                      Menunggu
                    </span>
                  )}
                  <p className="text-xs font-bold text-white truncate mt-0.5">
                    {slot.name}
                  </p>
                  <p className="text-[10px] text-gray-400 truncate">
                    {slot.major} • {slot.role}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Guarantee & CTA */}
      <div className="mt-6 pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-gray-800/60">
        <div className="flex items-center gap-2 text-gray-300 text-xs">
          <ShieldCheck className="w-4 h-4 text-[#FEDC8A] shrink-0" aria-hidden="true" />
a          <span className="text-[11px] sm:text-xs">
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

