"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import Navbar from "../../components/layout/Navbar";
import { title } from "process";

// ============================================================
// DATA SECTION
// ============================================================

const competitions = [
  {
    id: 1,
    title: "GEMASTIK XVII Cabang UX Design",
    category: "UI/UX Design",
    organizer: "Kemendikbudristek",
    level: "Nasional",
    deadline: 2,
    deadlineLabel: "H-2 Penutupan!",
    urgent: true,
    rolesNeeded: ["1 Hipster", "1 Hacker"],
    prize: "TAK 500.000 + Sertifikat",
  },
  {
    id: 2,
    title: "LIDM Divisi Inovasi Digital",
    category: "Hackathon",
    organizer: "IEEE Indonesia",
    level: "Internasional",
    deadline: 8,
    deadlineLabel: "8 Hari Lagi",
    urgent: false,
    rolesNeeded: ["2 Hacker", "1 Hipster", "1 Hustler"],
    prize: "TAK 1.200.000 + Internship",
  },
  {
    id: 3,
    title: "UI/UX National Challenge ITB",
    category: "UI/UX Design",
    organizer: "ITB Alumni",
    level: "Nasional",
    deadline: 14,
    deadlineLabel: "14 Hari Lagi",
    urgent: false,
    rolesNeeded: ["2 Hipster", "1 Hacker"],
    prize: "TAK 750.000 + Workshop Kit",
  },
  {
    id: 4,
    title: "Business Case Competition BEM",
    category: "Business Case",
    organizer: "FE Universitas Indonesia",
    level: "Nasional",
    deadline: 5,
    deadlineLabel: "H-5 Penutupan!",
    urgent: true,
    rolesNeeded: ["2 Hustler", "1 Hipster"],
    prize: "TAK 300.000 + Sertifikat",
  },
  {
    id: 5,
    title: "Hackathon Merdeka Belajar",
    category: "Hackathon",
    organizer: "Kemendikbudristek",
    level: "Nasional",
    deadline: 12,
    deadlineLabel: "12 Hari Lagi",
    urgent: false,
    rolesNeeded: ["3 Hacker", "1 Hipster", "1 Hustler"],
    prize: "TAK 2.000.000 + Beasiswa",
  },
  {
    id: 6,
    title: "Pitch Deck Competition Startup",
    category: "Business Case",
    organizer: "Startup Indonesia",
    level: "Internasional",
    deadline: 20,
    deadlineLabel: "20 Hari Lagi",
    urgent: false,
    rolesNeeded: ["1 Hustler", "1 Hipster", "1 Hacker"],
    prize: "TAK 5.000.000 + Incubator",
  },
  {
    id: 7,
    title: "Graphic Design Marathon 2026",
    category: "UI/UX Design",
    organizer: "DKV Universitas Gadjah Mada",
    level: "Nasional",
    deadline: 1,
    deadlineLabel: "H-1 Penutupan!",
    urgent: true,
    rolesNeeded: ["2 Hipster"],
    prize: "TAK 250.000 + Gallery Exhibit",
  },
  {
    id: 8,
    title: "Data Science Challenge Batch 4",
    category: "IT & Hackathon",
    organizer: "Dicoding Indonesia",
    level: "Nasional",
    deadline: 10,
    deadlineLabel: "10 Hari Lagi",
    urgent: false,
    rolesNeeded: ["2 Hacker", "1 Researcher"],
    prize: "TAK 1.500.000 + Certificate",
  },
  {
    id: 9,
    title: "Social Impact Innovation Cup",
    category: "Business Case",
    organizer: "Yayasan Sosial Indonesia",
    level: "Nasional",
    deadline: 6,
    deadlineLabel: "H-6 Penutupan!",
    urgent: true,
    rolesNeeded: ["1 Hustler", "1 Hipster", "1 Hacker", "1 Researcher"],
    prize: "TAK 400.000 + Mentoring",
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

const curationMetrics = [
  { label: "Lomba Aktif", value: "247", icon: "🏆", change: "+12 bulan ini" },
  {
    label: "Deadline Terdekat",
    value: "H-1",
    icon: "⏰",
    change: "Graphic Design Marathon",
  },
  {
    label: "Tim Tersedia",
    value: "1.240",
    icon: "👥",
    change: "+89 minggu ini",
  },
  {
    label: "Undangan Terkirim",
    value: "3.847",
    icon: "📩",
    change: "98% diterima",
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
        className="w-5 h-5"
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
    <div className="max-w-6xl w-full mx-auto px-4">
      <div className="flex items-center gap-2 overflow-x-auto pb-2 snap-x snap-mandatory">
        {filterOptions.map((option) => (
          <button
            key={option}
            onClick={() => onFilterChange(option)}
            className={`shrink-0 px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeFilter === option
                ? "bg-[#0C0C20] text-white"
                : "bg-white border border-[#E5E7EB] text-[#0C0C20] hover:border-[#D89201] hover:text-[#D89201]"
            }`}
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  );
}

// ============================================================
// COMPONENT: CompetitionCard
// ============================================================

function CompetitionCard({ competition }) {
  const isUrgent = competition.urgent;

  return (
    <article className="bg-white rounded-2xl border border-[#E5E7EB] shadow-sm hover:shadow-md hover:border-[#D89201] hover:-translate-y-1 transition-all duration-200 cursor-pointer overflow-hidden group">
      {/* Card Header: Category + Countdown */}
      <div className="p-4 pb-3 flex items-start justify-between gap-2">
        <span
          className={`inline-flex items-center px-3 py-1 rounded-full text-[11px] font-semibold tracking-wide ${
            isUrgent
              ? "bg-[#FEE2E2] text-[#DC2626] border border-[#DC2626]"
              : "bg-[#F3F4F6] text-[#0C0C20] border border-[#E5E7EB]"
          }`}
        >
          {competition.category}
        </span>
        <span
          className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-bold tracking-wide ${
            isUrgent
              ? "bg-[#FEE2E2] text-[#DC2626] border border-[#DC2626]"
              : "bg-[#F3F4F6] text-[#0C0C20] border border-[#E5E7EB]"
          }`}
        >
          {isUrgent && <span>🔥</span>}
          {isUrgent ? "⏳" : "📅"} {competition.deadlineLabel}
        </span>
      </div>

      {/* Card Body: Title, Organizer, Level */}
      <div className="px-4 pb-3">
        <h3 className="text-[15px] font-bold text-[#0C0C20] leading-snug mb-2 group-hover:text-[#D89201] transition-colors">
          {competition.title}
        </h3>
        <div className="flex items-center gap-2 mb-2">
          <span className="text-xs text-[#6B7280]">
            {competition.organizer}
          </span>
          <span className="w-1 h-1 rounded-full bg-[#E5E7EB]"></span>
          <span
            className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
              competition.level === "Internasional"
                ? "bg-[#FEDC8A] text-[#0C0C20]"
                : "bg-[#F3F4F6] text-[#0C0C20] border border-[#E5E7EB]"
            }`}
          >
            {competition.level}
          </span>
        </div>

        {/* Roles Needed */}
        <div className="flex flex-wrap gap-1.5 mb-3">
          {competition.rolesNeeded.map((role) => (
            <span
              key={role}
              className="px-2.5 py-1 rounded-full bg-[#FEDC8A] text-[#0C0C20] text-[11px] font-semibold"
            >
              {role}
            </span>
          ))}
        </div>
      </div>

      {/* Card Footer: Prize + Action */}
      <div className="px-4 py-3 border-t border-[#E5E7EB] flex items-center justify-between">
        <span className="text-[11px] text-[#6B7280] font-medium">
          {competition.prize}
        </span>
        <button className="bg-[#D89201] hover:bg-[#FEC008] text-[#0C0C20] text-[11px] font-bold px-4 py-2 rounded-full transition-colors flex items-center gap-1.5 group-hover:shadow-md">
          Lihat & Cari Tim ↗
        </button>
      </div>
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
// COMPONENT: KeahlianPalingDibutuhkanCard
// ============================================================

function KeahlianPalingDibutuhkanCard() {
  return (
    <section className="bg-white rounded-2xl border border-[#E5E7EB] shadow-sm p-5">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0C0C20] text-white text-[11px] font-semibold tracking-wide">
          <span>⚡</span> Keahlian Paling Dibutuhkan
        </span>
        <span className="text-[11px] text-[#6B7280] font-medium">
          Update real-time
        </span>
      </div>

      <h3 className="text-sm font-bold text-[#0C0C20] mb-1">
        Skill yang Paling Dicari Tim
      </h3>
      <p className="text-[11px] text-[#6B7280] mb-4">
        Pilih keahlianmu agar mudah ditemukan rekan tim ideal.
      </p>

      {/* Skill Pills */}
      <div className="flex flex-wrap gap-2">
        {trendingSkills.map((skill) => (
          <span
            key={skill}
            className="px-3 py-1.5 rounded-full bg-[#FEDC8A] border border-[#D89201]/30 text-[#0C0C20] text-[11px] font-semibold cursor-pointer hover:bg-[#FEC008] transition-colors"
          >
            {skill}
          </span>
        ))}
      </div>

      {/* Tip */}
      <div className="bg-[#FFF9EC] border border-[#FEDC8A] rounded-xl p-3 mt-4 flex items-start gap-2.5">
        <span className="text-sm">💡</span>
        <p className="text-[11px] text-amber-950 leading-snug">
          Profil dengan minimal 3 skill memiliki peluang 4x lebih tinggi diajak
          membentuk tim.
        </p>
      </div>
    </section>
  );
}

// ============================================================
// COMPONENT: MetrikKurasiLombaCard
// ============================================================

function MetrikKurasiLombaCard() {
  return (
    <section className="bg-white rounded-2xl border border-[#E5E7EB] shadow-sm p-5">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0C0C20] text-white text-[11px] font-semibold tracking-wide">
          <span>📊</span> Metrik Kurasi Lomba
        </span>
      </div>

      <h3 className="text-sm font-bold text-[#0C0C20] mb-4">
        Ringkasan Kurasi
      </h3>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 gap-3">
        {curationMetrics.map((metric) => (
          <div
            key={metric.label}
            className="bg-[#F3F4F6] rounded-xl p-3 text-center"
          >
            <span className="text-lg">{metric.icon}</span>
            <div className="text-lg font-bold text-[#0C0C20] mt-1">
              {metric.value}
            </div>
            <div className="text-[10px] text-[#6B7280] font-medium mt-0.5">
              {metric.label}
            </div>
            <div className="text-[10px] text-[#D89201] font-semibold mt-1">
              {metric.change}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

// ============================================================
// COMPONENT: BypassSocialAnxietyCard
// ============================================================

function BypassSocialAnxietyCard() {
  return (
    <section className="bg-white rounded-2xl border border-[#E5E7EB] shadow-sm p-5">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0C0C20] text-white text-[11px] font-semibold tracking-wide">
          <span>🤝</span> Bypass Social Anxiety
        </span>
      </div>

      <h3 className="text-sm font-bold text-[#0C0C20] mb-1">
        Formalkan Timmu Tanpa Basa-Basi
      </h3>
      <p className="text-[11px] text-[#6B7280] mb-4">
        Tidak perlu canggung DM orang asing. Gunakan undangan formal terstruktur
        langsung dari platform.
      </p>

      {/* Feature List */}
      <div className="space-y-3">
        {socialAnxietyFeatures.map((feature) => (
          <div
            key={feature.title}
            className="flex items-start gap-3 p-3 rounded-xl bg-[#F3F4F6] hover:bg-[#FEDC8A]/30 transition-colors"
          >
            <span className="text-xl shrink-0">{feature.icon}</span>
            <div>
              <div className="text-xs font-bold text-[#0C0C20]">
                {feature.title}
              </div>
              <div className="text-[11px] text-[#6B7280] mt-0.5">
                {feature.desc}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* CTA */}
      <button className="w-full mt-4 bg-[#D89201] hover:bg-[#FEC008] text-[#0C0C20] text-xs font-bold py-2.5 rounded-full transition-colors cursor-pointer">
        Cari Rekan Sekarang ↗
      </button>
    </section>
  );
}

// ============================================================
// COMPONENT: BentoCard (Dark Hero Card with Social Proof)
// ============================================================

function BentoCard() {
  return (
    <section className="lg:col-span-7 bg-[#0C0C20] rounded-[28px] p-7 sm:p-9 md:p-10 text-white flex flex-col justify-between shadow-lg relative overflow-hidden">
      {/* Subtle radial ambient glow */}
      <div className="absolute -top-24 -right-24 w-80 h-80 bg-[#D89201]/10 rounded-full blur-3xl pointer-events-none" />

      <div>
        {/* Top Category Badge */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#1A1A32] border border-[#2D2D4D] text-[#FEDC8A] text-xs font-semibold tracking-wide mb-6">
          <span>🏆</span> KOMPETISI PRIORITAS UTAMA • PUSPRESNAS KEMDIKBUDRISTEK
        </div>

        {/* Main Headline */}
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-white leading-[1.25] mb-4">
          GEMASTIK XVII: DIVISI UX DESIGN →
        </h1>

        {/* Subtitle Paragraph */}
        <p className="text-gray-300 text-xs sm:text-sm md:text-[14px] leading-relaxed mb-7 max-w-xl border-b border-[#E5E7EB]">
          Kompetisi TIK mahasiswa paling bergengsi tingkat nasional. Butuh
          formasi lengkap 3 orang lintas fakultas sebelum batas waktu portal
          kampus ditutup.
        </p>

        {/* Avatar Stack + Active Indicator */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex -space-x-2.5 overflow-hidden">
            <div className="inline-block h-9 w-9 rounded-full ring-2 ring-[#0C0C20] overflow-hidden bg-amber-200">
              <Image
                src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&amp;auto=format&amp;fit=crop&amp;q=80"
                alt="Mahasiswi"
                width={36}
                height={36}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="inline-block h-9 w-9 rounded-full ring-2 ring-[#0C0C20] overflow-hidden bg-blue-200">
              <Image
                src="https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=100&amp;auto=format&amp;fit=crop&amp;q=80"
                alt="Mahasiswa"
                width={36}
                height={36}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="inline-block h-9 w-9 rounded-full ring-2 ring-[#0C0C20] overflow-hidden bg-rose-200">
              <Image
                src="https://images.unsplash.com/photo-1517841905240-472988babdf9?w=100&amp;auto=format&amp;fit=crop&amp;q=80"
                alt="Mahasiswi"
                width={36}
                height={36}
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          <div className="inline-flex items-start gap-2 px-3.5 py-1.5 text-xs text-white">
            <span className="font-bold text-[#FEDC8A]">45+ Mahasiswa</span>
            Sedang Mencari Tim Untuk Lomba ini
          </div>
        </div>
      </div>

      <div>
        <a href="" className=""></a>
      </div>

      {/* Bottom Highlight Testimonial Card */}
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
      const shouldSucceed = true;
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
    // eslint-disable-next-line react-hooks/set-state-in-effect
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

  return (
    <div className="min-h-screen bg-white text-[#0C0C20] font-sans">
      {/* Navigation Bar (reusable, unchanged) */}
      <Navbar
        active="lomba"
        onNavigate={(href) => (window.location.href = href)}
        onCreateTeam={() => {}}
        inboxCount={3}
      />

      {/* Main Content */}
      <main className="max-w-6xl w-full mx-auto px-4 py-4">
        {/* Page Header */}
        <Breadcrumb />
        {/* State Switcher (for demonstration) */}
        <div className="flex items-center gap-2 mb-6 pb-4 border-b border-[#E5E7EB]">
          <span className="text-xs font-semibold text-[#6B7280] mr-2">
            State Demo:
          </span>
          {[
            {
              key: "loading",
              label: "⏳ Loading",
              color: "bg-[#F3F4F6] text-[#0C0C20]",
            },
            {
              key: "loaded",
              label: "✅ Loaded",
              color: "bg-[#D1FAE5] text-[#0C0C20]",
            },
            {
              key: "error",
              label: "❌ Error",
              color: "bg-[#FEE2E2] text-[#DC2626]",
            },
          ].map((state) => (
            <button
              key={state.key}
              onClick={() => {
                if (state.key === "loading") {
                  retry();
                } else if (state.key === "loaded") {
                  setData(competitions);
                  setStatus("loaded");
                } else {
                  setStatus("error");
                  setData([]);
                }
              }}
              className={`px-3 py-1.5 rounded-full text-[11px] font-semibold transition-all cursor-pointer ${
                status === state.key
                  ? "ring-2 ring-[#D89201] ring-offset-1"
                  : ""
              } ${state.color}`}
            >
              {state.label}
            </button>
          ))}
        </div>

        {/* === LOADING STATE === */}
        {status === "loading" && (
          <section aria-label="Loading competitions">
            {/* Skeleton for Hero Bento Card */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mb-6">
              <div className="lg:col-span-7 bg-[#0C0C20] rounded-[28px] p-7 sm:p-9 md:p-10 text-white flex flex-col justify-between shadow-lg relative overflow-hidden animate-pulse">
                <div className="absolute -top-24 -right-24 w-80 h-80 bg-[#D89201]/10 rounded-full blur-3xl pointer-events-none"></div>
                <div>
                  <div className="h-6 w-36 rounded-full bg-[#1A1A32] border border-[#2D2D4D] mb-6"></div>
                  <div className="h-8 w-3/4 rounded bg-[#2A2A4A] mb-4"></div>
                  <div className="h-4 w-1/2 rounded bg-[#2A2A4A] mb-7"></div>
                  <div className="flex gap-3">
                    <div className="h-9 w-9 rounded-full bg-[#2A2A4A]"></div>
                    <div className="h-9 w-9 rounded-full bg-[#2A2A4A]"></div>
                    <div className="h-9 w-9 rounded-full bg-[#2A2A4A]"></div>
                  </div>
                </div>
                <div className="h-24 rounded-2xl bg-[#2A2A4A] mt-8"></div>
              </div>
              <div className="lg:col-span-5 space-y-5">
                <div className="bg-white rounded-2xl border border-[#E5E7EB] shadow-sm p-5 animate-pulse">
                  <div className="h-4 w-24 rounded-full bg-[#F3F4F6] mb-4"></div>
                  <div className="h-5 w-3/4 rounded bg-[#F3F4F6] mb-3"></div>
                  <div className="h-4 w-1/2 rounded bg-[#F3F4F6]"></div>
                </div>
                <div className="bg-white rounded-2xl border border-[#E5E7EB] shadow-sm p-5 animate-pulse">
                  <div className="h-4 w-24 rounded-full bg-[#F3F4F6] mb-4"></div>
                  <div className="h-5 w-3/4 rounded bg-[#F3F4F6] mb-3"></div>
                  <div className="h-4 w-1/2 rounded bg-[#F3F4F6]"></div>
                </div>
              </div>
            </div>
            {/* Skeleton for info cards row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">
              {Array.from({ length: 3 }).map((_, i) => (
                <div
                  key={i}
                  className="bg-white rounded-2xl border border-[#E5E7EB] shadow-sm p-5 animate-pulse"
                >
                  <div className="h-4 w-24 rounded-full bg-[#F3F4F6] mb-4"></div>
                  <div className="h-5 w-3/4 rounded bg-[#F3F4F6] mb-3"></div>
                  <div className="h-4 w-1/2 rounded bg-[#F3F4F6] mb-4"></div>
                  <div className="flex gap-2">
                    <div className="h-6 w-16 rounded-full bg-[#F3F4F6]"></div>
                    <div className="h-6 w-20 rounded-full bg-[#F3F4F6]"></div>
                    <div className="h-6 w-14 rounded-full bg-[#F3F4F6]"></div>
                  </div>
                </div>
              ))}
            </div>
            {/* Skeleton for competition grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {Array.from({ length: 6 }).map((_, i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          </section>
        )}

        {/* === ERROR STATE === */}
        {status === "error" && <ErrorState onRetry={retry} />}

        {/* === LOADED STATE === */}
        {status === "loaded" && (
          <>
            {/* Quick Filter Chips */}
            <FilterChips
              activeFilter={activeFilter}
              onFilterChange={setActiveFilter}
            />

            {/* Hero Bento Card */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mt-6">
              <BentoCard />

              {/* Right Column: Quick Stats */}
              <div className="lg:col-span-5 space-y-5">
                <MetrikKurasiLombaCard />
                <BypassSocialAnxietyCard />
              </div>
            </div>

            {/* Keahlian Paling Dibutuhkan Card (full width below filters) */}
            <div className="mt-6">
              <KeahlianPalingDibutuhkanCard />
            </div>

            {/* Results count */}
            <div className="max-w-6xl w-full mx-auto px-4 mt-8 mb-4">
              <p className="text-xs text-[#6B7280] font-medium">
                Menampilkan {filteredCompetitions.length} dari {data.length}{" "}
                lomba
              </p>
            </div>

            {/* === MADING DIGITAL AKTIF GRID === */}
            {filteredCompetitions.length > 0 ? (
              <section
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
                aria-label="Mading Digital Aktif"
              >
                {/* Most urgent card spans 2 columns on md+ */}
                {filteredCompetitions
                  .filter((c) => c.urgent)
                  .slice(0, 1)
                  .map((competition) => (
                    <div
                      key={competition.id}
                      className="md:col-span-2 lg:col-span-1"
                    >
                      <CompetitionCard competition={competition} />
                    </div>
                  ))}

                {/* Remaining competitions */}
                {filteredCompetitions
                  .filter(
                    (c) =>
                      !c.urgent ||
                      c.id !==
                        filteredCompetitions
                          .filter((uc) => uc.urgent)
                          .slice(0, 1)[0]?.id,
                  )
                  .map((competition) => (
                    <CompetitionCard
                      key={competition.id}
                      competition={competition}
                    />
                  ))}
              </section>
            ) : (
              /* Empty State */
              <section className="text-center py-16">
                <div className="bg-white rounded-2xl border border-[#E5E7EB] shadow-sm p-10 max-w-md mx-auto">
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
              </section>
            )}
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="max-w-6xl w-full mx-auto px-4 py-6 mt-12 border-t border-[#E5E7EB]">
        <p className="text-xs text-[#6B7280] text-center">
          © 2026 SobatPodium. Platform Agregator Kompetisi Mahasiswa Indonesia
        </p>
      </footer>
    </div>
  );
}
