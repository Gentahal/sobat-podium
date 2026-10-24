"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import Navbar from "../../components/layout/Navbar";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  CircleCheck,
  Flame,
  GraduationCap,
  ShieldCheck,
  Star,
  Trophy,
  UserPlus,
} from "lucide-react";
import { ArrowUpRight } from "lucide-react";

import skillLogo from "@/public/images/skill-logo.png";

// ============================================================
// DATA SECTION
// ============================================================

export const competitions = [
  {
    id: 1,
    category: "Inovasi Digital (Puspresnas)",
    title: "LIDM 2026 - Divisi Inovasi Pembelajaran Digital",
    organizer: "Balai Pengembangan Talenta Indonesia (BPTI) Kemendikbud",
    daysLeft: 2,
    rolesNeeded: ["1 Hipster (UI/UX)", "1 Hacker (Web Dev)"],
    takPoints: 25,
    prize: "Rp 50 Jt",
  },
  {
    id: 2,
    category: "Hackathon",
    title: "LIDM Divisi Inovasi Digital",
    organizer: "IEEE Indonesia",
    daysLeft: 8,
    rolesNeeded: [
      "2 Hacker (Web Dev)",
      "1 Hipster (UI/UX)",
      "1 Hustler (Bisnis)",
    ],
    takPoints: 30,
    prize: "Rp 20 Jt",
  },
  {
    id: 3,
    category: "UI/UX Design",
    title: "UI/UX National Challenge ITB",
    organizer: "ITB Alumni",
    daysLeft: 14,
    rolesNeeded: ["2 Hipster (UI/UX)", "1 Hacker (Web Dev)"],
    takPoints: 20,
    prize: "Rp 15 Jt",
  },
  {
    id: 4,
    category: "Business Case",
    title: "Business Case Competition BEM",
    organizer: "FE Universitas Indonesia",
    daysLeft: 5,
    rolesNeeded: ["2 Hustler (Bisnis)", "1 Hipster (UI/UX)"],
    takPoints: 15,
    prize: "Rp 10 Jt",
  },
  {
    id: 5,
    category: "Hackathon",
    title: "Hackathon Merdeka Belajar",
    organizer: "Kemendikbudristek",
    daysLeft: 12,
    rolesNeeded: [
      "3 Hacker (Web Dev)",
      "1 Hipster (UI/UX)",
      "1 Hustler (Bisnis)",
    ],
    takPoints: 35,
    prize: "Rp 40 Jt",
  },
  {
    id: 6,
    category: "Business Case",
    title: "Pitch Deck Competition Startup",
    organizer: "Startup Indonesia",
    daysLeft: 20,
    rolesNeeded: [
      "1 Hustler (Bisnis)",
      "1 Hipster (UI/UX)",
      "1 Hacker (Web Dev)",
    ],
    takPoints: 30,
    prize: "Rp 100 Jt",
  },
  {
    id: 7,
    category: "UI/UX Design",
    title: "Graphic Design Marathon 2026",
    organizer: "DKV Universitas Gadjah Mada",
    daysLeft: 1,
    rolesNeeded: ["2 Hipster (UI/UX)"],
    takPoints: 10,
    prize: "Rp 5 Jt",
  },
  {
    id: 8,
    category: "IT & Hackathon",
    title: "Data Science Challenge Batch 4",
    organizer: "Dicoding Indonesia",
    daysLeft: 10,
    rolesNeeded: ["2 Hacker (Data/ML)", "1 Researcher (Riset)"],
    takPoints: 25,
    prize: "Rp 25 Jt",
  },
  {
    id: 9,
    category: "Business Case",
    title: "Social Impact Innovation Cup",
    organizer: "Yayasan Sosial Indonesia",
    daysLeft: 6,
    rolesNeeded: [
      "1 Hustler (Bisnis)",
      "1 Hipster (UI/UX)",
      "1 Hacker (Web Dev)",
      "1 Researcher (Riset)",
    ],
    takPoints: 15,
    prize: "Rp 8 Jt",
  },
];

const filterOptions = [
  "Semua",
  "Mendesak < 3 Hari",
  "UI/UX & Desain",
  "IT & Hackathon",
  "Bisnis & KTI",
  "Gratis Pendaftaran",
];

const trendingSkills = [
  "UI/UX Design",
  "React.js",
  "Figma",
  "Business Case",
  "Python AI",
  "Pitch Deck",
  "Copywriting",
  "Data Science",
  "Flutter",
  "Financial Modeling",
];

const METRICS = [
  {
    value: "28",
    label: "Lomba Aktif Terverifikasi",
    Icon: Trophy,
    iconClass: "text-goldenrod",
    Trail: BadgeCheck,
    trailClass: "text-[#6B7280]",
  },
  {
    value: "6",
    label: "Tutup Minggu Ini (High Urgency)",
    Icon: Flame,
    iconClass: "text-urgent",
    urgent: true,
    badge: "H-3",
  },
  {
    value: "100+",
    label: "Rata-rata Poin TAK Kampus",
    Icon: Star,
    iconClass: "text-amber",
    Trail: GraduationCap,
    trailClass: "text-[#6B7280]",
  },
  {
    value: "92%",
    label: "Tim Terbentuk Bebas Free-Rider",
    Icon: ShieldCheck,
    iconClass: "text-available",
    Trail: CircleCheck,
    trailClass: "text-available",
  },
];

const socialAnxietyFeatures = [
  {
    icon: "📋",
    title: "Undangan Formal",
    desc: "Kirim undangan terstruktur tanpa basa-basi via DM",
  },
  {
    icon: "⭐",
    title: "Rapor Kolaborasi",
    desc: "Validasi keahlian rekan melalui review terverifikasi",
  },
  {
    icon: "🛡️",
    title: "Anti Free-Rider",
    desc: "Sistem kepercayaan berbasis kontribusi nyata",
  },
];

// ============================================================
// COMPONENT: Breadcrumps
// ============================================================

function Breadcrumb({ label = "Lomba" }) {
  return (
    <nav
      aria-label="Breadcrumb"
      className="flex items-center gap-1 text-goldenrod text-xl font-bold uppercase"
    >
      {label}
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        className="w-4 h-4"
        aria-hidden="true"
      >
        <path d="m9 18 6-6-6-6" />
      </svg>
    </nav>
  );
}

// ============================================================
// COMPONENT: FilterChips
// ============================================================

function FilterChips({ activeFilter, onFilterChange }) {
  return (
    <div className="flex flex-wrap items-center gap-2.5 mb-2">
      {filterOptions.map((option) => {
        const isUrgent = option.includes("Mendesak");
        const isActive = activeFilter === option;

        let btnClass =
          "bg-white border border-[#E5E7EB] text-[#6B7280] hover:border-[#D89201] hover:text-[#D89201]";

        if (isActive) {
          btnClass = "bg-[#D89201] border-[#D89201] text-[#0C0C20]";
        } else if (isUrgent) {
          btnClass =
            "bg-[#FEF2F2] border-[#FEE2E2] text-[#DC2626] hover:bg-[#FEE2E2]";
        }

        return (
          <button
            key={option}
            onClick={() => onFilterChange(option)}
            className={`px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${btnClass}`}
          >
            {isUrgent && <span aria-hidden="true">🔥</span>}
            {option}
          </button>
        );
      })}
    </div>
  );
}

// ============================================================
// COMPONENT: NeededSkill
// ============================================================

function KeahlianPalingDibutuhkanCard({ onSkillClick }) {
  return (
    <section className="bg-white rounded-3xl border border-[#E5E7EB] shadow-sm p-5 sm:p-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 mb-3">
        <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#0C0C20] text-white text-[11px] sm:text-xs font-semibold tracking-wide">
          Keahlian Paling Dibutuhkan
        </span>
        <Image
          src={skillLogo}
          alt="Skill"
          width={26}
          height={26}
          className="shrink-0"
        />
      </div>

      <p className="text-xs sm:text-sm text-[#6B7280] mb-5">
        Klik skill untuk langsung filter lomba yang sesuai:
      </p>

      {/* Skill Pills */}
      <div className="flex flex-wrap gap-2">
        {trendingSkills.map((skill) => (
          <button
            key={skill}
            type="button"
            onClick={() => onSkillClick?.(skill)}
            className="px-3 py-1.5 rounded-full bg-[#FEDC8A] border border-[#D89201]/40 shadow-sm text-[#0C0C20] text-[11px] sm:text-xs font-semibold hover:bg-[#FEC008] transition-colors"
          >
            {skill}
          </button>
        ))}
      </div>

      <hr className="border-t border-[#E5E7EB] mt-6 mb-4" />

      <Link
        href="/matchmaking"
        className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#7A5200] hover:text-[#D89201] transition-colors"
      >
        Lihat 24+ Skill Lainnya di Matchmaking
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          className="w-4 h-4"
          aria-hidden="true"
        >
          <path d="M5 12h14m-6-6 6 6-6 6" />
        </svg>
      </Link>
    </section>
  );
}

// ============================================================
// COMPONENT: CompetitionCard
// ============================================================

function CompetitionCard({ competition, onDetail }) {
  const {
    category,
    title,
    organizer,
    daysLeft,
    rolesNeeded,
    takPoints,
    prize,
  } = competition;
  const urgent = daysLeft <= 7;

  return (
    <article className="rounded-3xl border border-[#E5E7EB] bg-white p-5 shadow-sm transition-shadow hover:shadow-md sm:p-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <span className="rounded-full border border-[#E5E7EB] bg-surface px-3 py-1.5 text-xs font-medium text-dark">
          {category}
        </span>
        <span
          className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-bold ${
            urgent
              ? "border-urgent bg-urgent-bg text-urgent"
              : "border-[#E5E7EB] bg-surface text-dark"
          }`}
        >
          <span aria-hidden="true">{urgent ? "⏳" : "📅"}</span>
          Sisa {daysLeft} Hari{urgent && "!"}
        </span>
      </div>

      {/* Body */}
      <h3 className="mt-4 text-xl font-bold leading-snug text-dark">{title}</h3>
      <p className="mt-2 text-sm text-[#6B7280]">{organizer}</p>

      <p className="mt-5 text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
        Formasi Dicari:
      </p>
      <ul className="mt-2 flex flex-wrap gap-2">
        {rolesNeeded.map((role, i) => (
          <li
            key={role}
            className="rounded-full border border-goldenrod/40 bg-navajo px-3 py-1.5 text-xs font-bold text-dark"
          >
            {i === 0 && "Butuh: "}
            {role}
          </li>
        ))}
      </ul>

      <hr className="my-5 border-[#E5E7EB]" />

      {/* Footer */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
        <span className="rounded-lg bg-[#EEF0FF] px-3 py-1.5 font-bold text-[#7A5200]">
          <span aria-hidden="true">🥇</span> {takPoints} Poin TAK
        </span>
        <span className="size-1 rounded-full bg-[#6B7280]" aria-hidden="true" />
        <span className="font-medium text-[#6B7280]">Hadiah {prize}</span>
      </div>

      <button
        type="button"
        onClick={() => onDetail?.(competition)}
        className="mt-4 flex w-full items-center justify-center gap-2 rounded-full border border-[#E5E7EB] bg-surface px-4 py-3.5 text-sm font-bold text-dark transition-colors hover:bg-navajo"
      >
        Detail &amp; Cari Tim
        <ArrowUpRight className="size-4" aria-hidden="true" />
      </button>
    </article>
  );
}

// ============================================================
// COMPONENT: SkeletonCard
// ============================================================

function SkeletonCard() {
  return (
    <div className="bg-white rounded-2xl border border-[#E5E7EB] shadow-sm overflow-hidden animate-pulse">
      <div className="p-4 pb-3 flex items-start justify-between gap-2">
        <div className="h-6 w-20 rounded-full bg-[#F3F4F6]"></div>
        <div className="h-6 w-24 rounded-full bg-[#F3F4F6]"></div>
      </div>
      <div className="px-4 pb-3 space-y-3">
        <div className="h-5 w-3/4 rounded bg-[#F3F4F6]"></div>
        <div className="h-4 w-1/2 rounded bg-[#F3F4F6]"></div>
        <div className="flex gap-2 mt-3">
          <div className="h-6 w-16 rounded-full bg-[#F3F4F6]"></div>
          <div className="h-6 w-20 rounded-full bg-[#F3F4F6]"></div>
          <div className="h-6 w-14 rounded-full bg-[#F3F4F6]"></div>
        </div>
      </div>
      <div className="px-4 py-3 border-t border-[#E5E7EB] flex items-center justify-between">
        <div className="h-4 w-28 rounded bg-[#F3F4F6]"></div>
        <div className="h-8 w-24 rounded-full bg-[#F3F4F6]"></div>
      </div>
    </div>
  );
}

// ============================================================
// COMPONENT: ErrorState
// ============================================================

function ErrorState({ onRetry }) {
  return (
    <section className="max-w-6xl w-full mx-auto px-4 py-16">
      <div className="bg-white rounded-2xl border-2 border-[#DC2626] shadow-sm p-10 text-center max-w-lg mx-auto">
        <div className="w-16 h-16 rounded-full bg-[#FEE2E2] flex items-center justify-center mx-auto mb-6">
          <span className="text-3xl">⚠️</span>
        </div>
        <h2 className="text-xl font-bold text-[#0C0C20] mb-3">
          Gagal Memuat Data Kompetisi
        </h2>
        <p className="text-sm text-[#6B7280] leading-relaxed mb-8">
          Gagal memuat data kompetisi. Periksa koneksi Anda dan coba lagi.
        </p>
        <button
          onClick={onRetry}
          className="bg-[#D89201] hover:bg-[#FEC008] text-[#0C0C20] font-bold py-3 px-8 rounded-full text-sm transition-colors cursor-pointer shadow-sm hover:shadow"
        >
          Coba Lagi ↻
        </button>
      </div>
    </section>
  );
}

// ============================================================
// COMPONENT: MetrikKurasiLombaCard
// ============================================================

function MetrikKurasiLombaCard({ onExplore, status = "loaded" }) {
  return (
    <section className="bg-white rounded-3xl border border-[#E5E7EB] shadow-sm p-5 sm:p-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-surface px-3 py-1 text-[11px] font-semibold text-dark">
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
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-available">
            <span className="size-2 rounded-full bg-available motion-safe:animate-pulse" />
            Live Sync
          </span>
        )}
      </div>
      <p className="mt-3 text-xs sm:text-sm text-[#6B7280]">
        Update Real-time Portal Kampus &amp; Puspresnas
      </p>

      {/* Metrics */}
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
                  ? "border-urgent/25 bg-urgent-bg"
                  : "border-[#E5E7EB] bg-surface"
              } ${status === "loading" ? "animate-pulse opacity-60" : ""}`}
            >
              <span
                className={`grid size-12 shrink-0 place-items-center rounded-full border bg-white ${
                  urgent ? "border-urgent/25" : "border-[#E5E7EB]"
                } ${iconClass}`}
              >
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <div
                  className={`text-2xl font-bold leading-none ${
                    urgent ? "text-urgent" : "text-dark"
                  }`}
                >
                  {status === "loading" ? "-" : value}
                </div>
                <div
                  className={`mt-1 text-xs font-medium ${
                    urgent ? "text-urgent" : "text-[#6B7280]"
                  }`}
                >
                  {label}
                </div>
              </div>
              {badge ? (
                <span className="shrink-0 rounded-full bg-urgent px-2.5 py-1 text-[11px] font-bold text-white">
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

      {/* Bypass Social Anxiety */}
      <div className="rounded-2xl border border-goldenrod/30 bg-navajo/80 p-5">
        <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-dark">
          <UserPlus className="size-4" aria-hidden="true" />
          Bypass Social Anxiety
        </div>
        <h3 className="mt-3 text-lg font-bold leading-snug text-dark">
          Punya Ide tapi Belum Punya Formasi Tim?
        </h3>
        <p className="mt-2 max-w-xs text-sm leading-relaxed text-dark/80">
          Temukan mahasiswa lintas fakultas dengan skill terverifikasi &amp;
          bebas canggung via matchmaking.
        </p>
        <button
          type="button"
          onClick={onExplore}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-dark px-4 py-3.5 text-xs font-semibold text-white transition-colors hover:bg-goldenrod"
        >
          Eksplor Direktori Mahasiswa
          <ArrowRight className="size-4" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}

// ============================================================
// COMPONENT: InlineErrorState (Replaces Full-page ErrorState)
// ============================================================

function InlineErrorState({ onRetry }) {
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
        Terjadi kendala saat menyinkronkan data kompetisi dari{" "}
        <code className="text-[#DC2626]">/public/data/lomba.json</code>. Mohon
        periksa koneksi internet kampus Anda atau coba muat ulang.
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

// ============================================================
// COMPONENT: BentoCard (Dark Hero Card with Social Proof)
// ============================================================

function BentoCard() {
  return (
    <section className="lg:col-span-8 bg-[#0C0C20] rounded-[28px] p-7 sm:p-9 md:p-10 flex flex-col justify-between shadow-lg relative overflow-hidden">
      {/* Subtle radial ambient glow */}
      <div className="absolute -top-24 -right-24 w-80 h-80 bg-[#D89201]/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10">
        {/* Top Row: Badges */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          {/* Top Category Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#1A1A32] border border-[#D89201]/40 text-[#FEDC8A] text-xs font-semibold tracking-wide">
            <span>🏆</span> KOMPETISI PRIORITAS UTAMA • PUSPRESNAS
            KEMDIKBUDRISTEK
          </div>

          {/* Urgency Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FEE2E2] border border-[#DC2626] text-[#DC2626] font-bold text-xs">
            <span>⏰ 🔥</span> Sisa 2 Hari! Ditutup 28 Oktober 2025
          </div>
        </div>

        {/* Main Headline */}
        <h1 className="text-2xl sm:text-3xl md:text-[40px] font-extrabold tracking-tight text-white leading-tight mb-2">
          GEMASTIK XVII: DIVISI UX DESIGN
        </h1>

        {/* Arrow */}
        <div className="text-white text-xl mb-6">→</div>

        {/* Subtitle Paragraph */}
        <p className="text-gray-300 text-sm md:text-[15px] leading-relaxed mb-8 max-w-3xl">
          Kompetisi TIK mahasiswa paling bergengsi tingkat nasional. Butuh
          formasi lengkap 3 orang lintas fakultas sebelum batas waktu portal
          kampus ditutup.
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
              <span className="font-bold text-[#FEDC8A]">45+ Mahasiswa</span>{" "}
              Sedang Mencari Tim untuk Lomba Ini
            </div>
          </div>

          {/* Middle: Rulebook Link */}
          <div className="hidden md:block">
            <a
              href="#"
              className="text-white text-sm font-medium underline underline-offset-4 decoration-white/50 hover:decoration-white transition-colors text-center inline-block leading-snug"
            >
              Buka Panduan Teknis
              <br />
              (Rulebook PDF)
            </a>
          </div>

          {/* Right: CTA Button */}
          <Link
            href="/detail-competition"
            className="w-full md:w-auto bg-[#D89201] hover:bg-[#FEC008] text-[#0C0C20] font-bold py-3 px-6 rounded-full text-sm transition-colors inline-flex justify-center items-center gap-2 cursor-pointer"
          >
            Detail & Cari Tim ↗
          </Link>

          {/* Mobile Only: Rulebook Link (ditampilkan di bawah tombol pada layar kecil) */}
          <div className="block md:hidden w-full text-center mt-2">
            <a
              href="#"
              className="text-white text-xs font-medium underline underline-offset-4 decoration-white/50 hover:decoration-white transition-colors"
            >
              Buka Panduan Teknis (Rulebook PDF)
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

// ============================================================
// COMPONENT: CompetitionPage
// ============================================================

export default function CompetitionPage() {
  const [status, setStatus] = useState("loading");
  const [activeFilter, setActiveFilter] = useState("Semua");
  const [data, setData] = useState([]);

  const retry = useCallback(() => {
    setStatus("loading");
    setData([]);

    const timer = setTimeout(() => {
      const shouldSucceed = true; // Set to false to test InlineErrorState
      if (shouldSucceed) {
        setData(competitions);
        setStatus("loaded");
      } else {
        setStatus("error");
      }
    }, 1500);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    return retry();
  }, [retry]);

  const filteredCompetitions = data.filter((comp) => {
    if (activeFilter === "Semua") return true;
    if (activeFilter === "Mendesak < 3 Hari") return comp.urgent;
    if (activeFilter === "UI/UX & Desain")
      return comp.category === "UI/UX Design";
    if (activeFilter === "IT & Hackathon")
      return (
        comp.category === "Hackathon" || comp.category === "IT & Hackathon"
      );
    if (activeFilter === "Bisnis & KTI")
      return comp.category === "Business Case";
    if (activeFilter === "Gratis Pendaftaran") return true;
    return true;
  });

  // Limit to exactly 4 competitions
  const limitedCompetitions = filteredCompetitions.slice(0, 4);

  return (
    <div className="min-h-screen w-full max-w-full bg-white text-[#0C0C20] font-sans">
      <Navbar
        active="lomba"
        onNavigate={(href) => (window.location.href = href)}
        onCreateTeam={() => {}}
        inboxCount={3}
      />

      <main className="w-full max-w-full px-4 md:px-8 lg:px-12 py-4">
        <Breadcrumb />

        {/* Quick Filter Chips */}
        <div className="mt-5 mb-6">
          <FilterChips
            activeFilter={activeFilter}
            onFilterChange={setActiveFilter}
          />
        </div>

        {/* Main Layout Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Hero & Mading Digital */}
          <div className="lg:col-span-8 space-y-6">
            <BentoCard />

            {/* Header Mading Digital */}
            <div className="flex flex-wrap justify-between items-end mt-8 mb-2 gap-4">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#D89201]"></span>
                Mading Digital Aktif
              </h2>

              {/* Contextual Status Indicators */}
              {status === "loading" && (
                <span className="text-xs text-[#D89201] font-medium flex items-center gap-1.5 bg-[#FFFbeb] px-3 py-1 rounded-full border border-[#fde68a]">
                  <span className="size-2 rounded-full bg-[#D89201] animate-pulse"></span>
                  Memuat Kompetisi...
                </span>
              )}
              {status === "error" && (
                <span className="text-xs text-[#DC2626] font-medium flex items-center gap-1.5 bg-[#FEE2E2] px-3 py-1 rounded-full border border-[#fca5a5]">
                  <span className="size-2 rounded-full bg-[#DC2626]"></span>
                  Gagal Terhubung
                </span>
              )}
              {status === "loaded" && (
                <p className="text-sm text-[#6B7280] font-medium">
                  Menampilkan {limitedCompetitions.length} dari {data.length}{" "}
                  Lomba
                </p>
              )}
            </div>

            {/* === MADING DIGITAL AKTIF GRID === */}
            <section
              className="grid grid-cols-1 md:grid-cols-2 gap-5"
              aria-label="Mading Digital Aktif"
            >
              {status === "loading" &&
                Array.from({ length: 4 }).map((_, i) => (
                  <SkeletonCard key={i} />
                ))}

              {status === "error" && <InlineErrorState onRetry={retry} />}

              {status === "loaded" &&
                limitedCompetitions.length > 0 &&
                limitedCompetitions.map((competition) => (
                  <CompetitionCard
                    key={competition.id}
                    competition={competition}
                  />
                ))}

              {status === "loaded" && limitedCompetitions.length === 0 && (
                <div className="col-span-1 md:col-span-2 text-center py-16 bg-white rounded-2xl border border-[#E5E7EB] shadow-sm">
                  <span className="text-4xl mb-4 block">🔍</span>
                  <h3 className="text-lg font-bold text-[#0C0C20] mb-2">
                    Tidak Ada Lomba Ditemukan
                  </h3>
                  <p className="text-sm text-[#6B7280] mb-6">
                    Tidak ada lomba yang cocok dengan filter yang dipilih.
                  </p>
                  <button
                    onClick={() => setActiveFilter("Semua")}
                    className="bg-[#D89201] hover:bg-[#FEC008] text-[#0C0C20] font-bold py-2.5 px-6 rounded-full text-sm transition-colors cursor-pointer"
                  >
                    Reset Filter
                  </button>
                </div>
              )}
            </section>
          </div>

          {/* Right Column: Sidebar (Skills, Metrics) */}
          <div className="lg:col-span-4 space-y-6">
            <KeahlianPalingDibutuhkanCard />
            {/* Mengirim status agar badge Live Sync dapat bereaksi */}
            <MetrikKurasiLombaCard status={status} />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full max-w-full px-4 md:px-8 lg:px-12 py-6 mt-12 border-t border-[#E5E7EB]">
        <p className="text-xs text-[#6B7280] text-start">
          © 2026 SobatPodium. Platform Agregator Kompetisi Mahasiswa Indonesia
        </p>
      </footer>
    </div>
  );
}
