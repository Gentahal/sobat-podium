"use client";
import { useState } from "react";
import Image from "next/image";
import {
  UserPlus,
  Share2,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Clock,
  Copy,
  Download,
  FileText,
  Link as LinkIcon,
  ShieldCheck,
  Star,
  Trophy,
  Users,
  Zap,
} from "lucide-react";

// ============================================================
// DATA MODELS (Move to /data/competitionDetail.js)
// ============================================================

export const detailData = {
  title: "GEMASTIK XVII: DIVISI UX DESIGN",
  category: "UI/UX & HCD • Puspresnas Kemendikbudristek",
  description:
    "Kompetisi TIK mahasiswa paling bergengsi tingkat nasional. Ciptakan solusi desain berbasis User Experience yang solutif untuk isu sosial dan industri nasional.",
  deadline:
    "Sisa 2 Hari : 14 Jam : 35 Menit (Ditutup 28 Oktober 2025, 23:59 WIB)",
  footerText:
    "45+ Mahasiswa Sedang Membentuk Tim • Bebas Free-Rider dengan Rapor Kolaborasi",
};

export const requiredSkills = {
  roles: [
    "Hipster (Lead UI/UX)",
    "Hacker (Frontend / Proto)",
    "Hustler (Pitch & Problem)",
  ],
  tools: [
    "Figma Auto-Layout",
    "User Research & Testing",
    "Design System",
    "Business Model Canvas",
  ],
  note: "Harus 3 mahasiswa aktif satu perguruan tinggi (diperbolehkan lintas fakultas/jurusan).",
};

export const metricsData = {
  prize: "Rp 30 Juta",
  points: "40 Poin",
  maxTeam: "3 Orang",
  candidatesReady: "18 Kandidat",
  requirements: [
    "Mahasiswa S1/D4/D3 Aktif",
    "Surat Rekomendasi Fakultas / BEM",
    "Bebas Biaya Pendaftaran (Gratis)",
  ],
};

export const timelineData = [
  {
    title: "Pendaftaran & Proposal",
    date: "10 - 26 Okt 2025",
    status: "completed",
  },
  {
    title: "Kurasi Internal & Submit Kampus",
    date: "Sedang Berlangsung di Ruang Puspresnas",
    badge: "H-2",
    status: "active",
  },
  {
    title: "Pengumuman Finalis Nasional",
    date: "15 November 2025",
    status: "pending",
  },
  {
    title: "Grand Final & Presentasi Karya",
    date: "01 - 04 Desember 2025",
    status: "pending",
  },
];

export const mockCandidates = [
  {
    id: 1,
    name: "Dimas Pratama",
    major: "DKV • Semester 5",
    role: "Hipster (Lead UI/UX)",
    rating: "4.8",
    completed: 8,
    verified: true,
    desc: "Spesialis design system, visual storytelling, dan interaksi mobile...",
    skills: ["Figma", "User Research", "Design System", "Micro-interaction"],
    isOpen: true,
    image:
      "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=100&auto=format&fit=crop&q=80",
  },
  {
    id: 2,
    name: "Farhan Rizky",
    major: "Informatika • Semester 5",
    role: "Hacker (Fullstack)",
    rating: "4.9",
    completed: 8,
    badge: "Fast Runner Badge (Clean Code Guarantee)",
    desc: "Front-end & mobile enthusiast. Suka eksplorasi Next.js, Tailwind, dan API...",
    skills: ["React.js", "Tailwind CSS", "Next.js", "TypeScript"],
    isOpen: true,
    image:
      "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=100&auto=format&fit=crop&q=80",
  },
  {
    id: 3,
    name: "Sarah Nabila",
    major: "Manajemen FEB • Smstr 7",
    role: "Hustler (Biz & Pitch)",
    rating: "5.0",
    completed: 5,
    badge: "Top Pitcher & BMC Champion 2024",
    desc: "Berpengalaman memenangkan kompetisi Business Plan nasional &...",
    skills: ["Pitch Deck", "Business Case", "Financial Model", "Market Sizing"],
    isOpen: true,
    image:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80",
  },
  {
    id: 4,
    name: "Kevin Ardiansyah",
    major: "Sains Data / AI • Smstr 5",
    role: "Hacker (ML/AI)",
    rating: "4.8",
    completed: 4,
    badge: "Data Wizard • Top 5% Kaggle Rank",
    desc: "Fokus pada Machine Learning, Natural Language Processing, dan...",
    skills: ["Python", "TensorFlow", "Pandas", "Scikit-Learn"],
    isOpen: true,
    image:
      "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=100&auto=format&fit=crop&q=80",
  },
  {
    id: 5,
    name: "Althea Putri",
    major: "Teknik Komputer • Smstr 5",
    role: "Hacker (Embedded/IoT)",
    rating: "4.9",
    completed: 5,
    badge: "Hardware Pro • IoT National Finalist",
    desc: "Spesialis smart device prototyping, ESP32, sensor array, MQTT, dan...",
    skills: ["C++/Arduino", "ESP32", "MQTT", "Node-RED"],
    isOpen: true,
    image:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80",
  },
  {
    id: 6,
    name: "Faras Aulia Prake",
    major: "MBTI • Smstr 7",
    role: "Hustler (Copy & Speaking)",
    rating: "4.8",
    completed: 6,
    badge: "Storyteller • Juara 1 Debat & KTI Nasional",
    desc: "Menyusun narasi pitch kompetisi, copywriting proposal ilmiah, dan...",
    skills: ["Copywriting", "Public Speaking", "KTI", "PR Strategy"],
    isOpen: true,
    image:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80",
  },
];

// ============================================================
// COMPONENT: DetailBreadcrumb
// ============================================================

import Link from "next/link";

function DetailBreadcrumb() {
  return (
    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-2 text-[13px] font-bold text-[#6B7280]"
      >
        <Link 
          href="/competition" 
          className="hover:text-[#D89201] cursor-pointer uppercase transition-colors"
        >
          LOMBA
        </Link>
        <ChevronRight className="w-4 h-4" />
        <span className="text-[#D89201] uppercase">DETAIL & CARI TIM</span>
        <ChevronRight className="w-4 h-4 text-[#D89201]" />
      </nav>
      
      <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#FEF2F2] border border-[#FEE2E2] text-[#DC2626] font-bold text-xs shadow-sm">
        <span>🚨 🔥</span> H-2 Batas Akhir Submit Kampus
      </div>
    </div>
  );
}

// ============================================================
// COMPONENT: DetailHeroCard
// ============================================================

function DetailHeroCard({ data }) {
  return (
    <section className="bg-[#0C0C20] rounded-[28px] p-7 sm:p-9 md:p-10 flex flex-col justify-between shadow-lg relative overflow-hidden">
      {/* Subtle radial ambient glow */}
      <div className="absolute -top-24 -left-24 w-80 h-80 bg-[#D89201]/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10">
        {/* Top row: Badges and Rulebook button */}
        <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#1A1A32] border border-[#D89201]/40 text-[#FEDC8A] text-xs font-semibold tracking-wide">
            <span>🏅</span> {data.category}
          </div>

          <button className="inline-flex items-center gap-2 pl-4 pr-1.5 py-1.5 rounded-full bg-white text-[#0C0C20] font-bold text-xs hover:bg-gray-200 transition-colors">
            Rulebook.pdf
            <span className="bg-[#0C0C20] text-white p-1 rounded-full flex items-center justify-center">
              <ArrowUpRight className="w-3.5 h-3.5" />
            </span>
          </button>
        </div>

        {/* Headline with inline arrow */}
        <h1 className="text-2xl sm:text-3xl md:text-[40px] font-extrabold tracking-tight text-white leading-tight mb-4 flex items-center flex-wrap gap-3">
          {data.title}{" "}
          <span className="text-[#D89201] text-2xl sm:text-3xl md:text-[36px] font-medium leading-none">
            →
          </span>
        </h1>

        {/* Description */}
        <p className="text-gray-300 text-sm md:text-[15px] leading-relaxed mb-6 max-w-2xl">
          {data.description}
        </p>

        {/* Urgency Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#FEE2E2] border border-[#DC2626] text-[#DC2626] font-bold text-xs mb-10">
          <span>⏱️ 🔥</span> {data.deadline}
        </div>

        {/* Divider before actions */}
        <hr className="border-[#2D2D4D] mb-6" />

        {/* Bottom Actions and Footer Text (Stacked vertically) */}
        <div className="flex flex-col gap-5">
          {/* Action Buttons */}
          <div className="flex flex-wrap gap-3 w-full sm:w-auto">
            <button className="flex-1 sm:flex-none bg-[#D89201] hover:bg-[#FEC008] text-[#0C0C20] font-bold py-3 px-6 rounded-xl text-sm transition-colors inline-flex justify-center items-center gap-2">
              Buat Tim <UserPlus className="w-4 h-4" />
            </button>
            <button className="flex-1 sm:flex-none bg-transparent hover:bg-[#1A1A32] border border-[#2D2D4D] text-white font-bold py-3 px-6 rounded-xl text-sm transition-colors inline-flex justify-center items-center gap-2">
              <Share2 className="w-4 h-4" /> Salin Tautan Lomba
            </button>
          </div>

          {/* Footer Text */}
          <div className="text-[13px] text-gray-300 font-medium flex flex-wrap items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#10B981]"></span>
            {data.footerText}
          </div>
        </div>
      </div>
    </section>
  );
}

// ============================================================
// COMPONENT: CandidateCard
// ============================================================

function CandidateCard({ candidate }) {
  const isHipster = candidate.role.includes("Hipster");
  const isHacker = candidate.role.includes("Hacker");
  const isHustler = candidate.role.includes("Hustler");

  let roleColor = "text-[#6B7280]";
  let roleBg = "bg-gray-100";
  let tagBg = "bg-gray-100 border-gray-200";

  if (isHipster) {
    roleColor = "text-[#92400E]";
    roleBg = "bg-[#FEF3C7]";
    tagBg = "bg-[#FEF3C7] border-[#FDE68A]";
  }
  if (isHacker) {
    roleColor = "text-[#1E3A8A]";
    roleBg = "bg-[#DBEAFE]";
    tagBg = "bg-[#FEF3C7] border-[#FDE68A]";
  }
  if (isHustler) {
    roleColor = "text-[#9D174D]";
    roleBg = "bg-[#FCE7F3]";
    tagBg = "bg-[#FEF3C7] border-[#FDE68A]";
  }

  return (
    <div className="bg-white rounded-2xl border border-[#E5E7EB] p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col h-full">
      <div className="flex justify-between items-start mb-4">
        <span
          className={`text-[10px] font-bold px-2 py-1 rounded-md ${roleBg} ${roleColor}`}
        >
          {isHipster && "🎨 "}
          {isHacker && "💻 "}
          {isHustler && "📈 "}
          {candidate.role}
        </span>
        {candidate.isOpen && (
          <span className="flex items-center gap-1 text-[10px] font-bold text-[#10B981] bg-[#D1FAE5] px-2 py-1 rounded-full">
            <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]"></span> Open
          </span>
        )}
      </div>

      <div className="flex items-center gap-3 mb-4">
        <div className="relative">
          <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-white shadow-sm bg-gray-200">
            <Image
              src={candidate.image}
              alt={candidate.name}
              width={48}
              height={48}
              className="object-cover w-full h-full"
            />
          </div>
          <div className="absolute -bottom-1 -right-1 bg-white rounded-full p-0.5">
            <CheckCircle2 className="w-4 h-4 text-[#D89201]" />
          </div>
        </div>
        <div>
          <h4 className="font-bold text-[#0C0C20] text-[15px] leading-tight">
            {candidate.name}
          </h4>
          <p className="text-[11px] text-[#6B7280] mt-0.5">{candidate.major}</p>
          <div className="flex items-center gap-1 mt-1 text-[11px] font-medium text-[#6B7280]">
            <Star className="w-3.5 h-3.5 text-[#F59E0B] fill-current" />
            <span className="text-[#0C0C20] font-bold">{candidate.rating}</span>
            <span>({candidate.completed} Lomba Selesai)</span>
          </div>
        </div>
      </div>

      {(candidate.verified || candidate.badge) && (
        <div className="flex items-start gap-2 mb-3 bg-gray-50 border border-gray-100 p-2 rounded-lg text-[10px] text-[#4B5563] leading-snug">
          {candidate.verified ? (
            <ShieldCheck className="w-3.5 h-3.5 text-[#10B981] shrink-0 mt-0.5" />
          ) : (
            <Trophy className="w-3.5 h-3.5 text-[#D89201] shrink-0 mt-0.5" />
          )}
          <span>
            {candidate.verified
              ? "Anti Free-Rider Verified (100% On-Time)"
              : candidate.badge}
          </span>
        </div>
      )}

      <p className="text-xs text-[#6B7280] leading-relaxed mb-4 line-clamp-2">
        {candidate.desc}
      </p>

      <div className="flex flex-wrap gap-1.5 mb-auto">
        {candidate.skills.map((skill) => (
          <span
            key={skill}
            className={`text-[10px] font-bold text-[#7A5200] px-2 py-1 rounded-md border ${tagBg}`}
          >
            {skill}
          </span>
        ))}
      </div>

      <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-100">
        <span className="text-xs text-[#9CA3AF] font-medium">Portofolio:</span>
        <div className="flex items-center gap-2 text-[#6B7280]">
          <LinkIcon className="w-4 h-4 cursor-pointer hover:text-dark" />
          <FileText className="w-4 h-4 cursor-pointer hover:text-dark" />
        </div>
      </div>

      <div className="flex gap-2 mt-4">
        <button className="flex-1 bg-[#D89201] hover:bg-[#FEC008] text-[#0C0C20] font-bold py-2 rounded-lg text-xs transition-colors">
          Undang ke Tim
        </button>
        <button className="flex-1 bg-[#F3F4F6] hover:bg-[#E5E7EB] text-[#0C0C20] font-bold py-2 rounded-lg text-xs transition-colors">
          Lihat Profil
        </button>
      </div>
    </div>
  );
}

// ============================================================
// COMPONENT: CandidatesSection
// ============================================================

function CandidatesSection({ candidates }) {
  const [activeFilter, setActiveFilter] = useState("Semua");
  const filters = ["Semua", "Hipster", "Hacker", "Hustler"];

  return (
    <section className="mt-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <h2 className="text-xl font-bold text-[#0C0C20]">
            Mahasiswa Siap Diajak
          </h2>
          <span className="px-2.5 py-0.5 rounded-full bg-[#D1FAE5] text-[#065F46] text-[10px] font-bold uppercase tracking-wider">
            18 Tersedia
          </span>
        </div>

        <div className="flex bg-[#F3F4F6] p-1 rounded-full overflow-x-auto snap-x hide-scrollbar">
          {filters.map((f) => (
            <button
              key={f}
              onClick={() => setActiveFilter(f)}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition-colors whitespace-nowrap snap-center ${
                activeFilter === f
                  ? "bg-[#0C0C20] text-white"
                  : "text-[#6B7280] hover:text-[#0C0C20]"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
        {candidates.map((cand) => (
          <CandidateCard key={cand.id} candidate={cand} />
        ))}
      </div>

      {/* Pagination Footer */}
      <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4 bg-white border border-[#E5E7EB] rounded-2xl p-4 shadow-sm">
        <p className="text-xs text-[#6B7280] font-medium">
          Menampilkan <span className="font-bold text-[#0C0C20]">6</span> dari{" "}
          <span className="font-bold text-[#0C0C20]">320</span> Mahasiswa
          Terverifikasi
        </p>
        <div className="flex items-center gap-1 text-sm font-bold">
          <button className="w-8 h-8 flex items-center justify-center rounded-lg border border-[#E5E7EB] text-[#9CA3AF] hover:bg-gray-50">
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button className="w-8 h-8 flex items-center justify-center rounded-lg bg-[#D89201] text-white">
            1
          </button>
          <button className="w-8 h-8 flex items-center justify-center rounded-lg text-[#6B7280] hover:bg-gray-50">
            2
          </button>
          <button className="w-8 h-8 flex items-center justify-center rounded-lg text-[#6B7280] hover:bg-gray-50">
            3
          </button>
          <span className="w-8 h-8 flex items-center justify-center text-[#9CA3AF]">
            ..
          </span>
          <button className="w-8 h-8 flex items-center justify-center rounded-lg text-[#6B7280] hover:bg-gray-50">
            12
          </button>
          <button className="w-8 h-8 flex items-center justify-center rounded-lg border border-[#E5E7EB] text-[#0C0C20] hover:bg-gray-50">
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
}

// ============================================================
// COMPONENT: SidebarSkills
// ============================================================

function SidebarSkills({ skills }) {
  return (
    <section className="bg-white rounded-3xl border border-[#E5E7EB] shadow-sm p-6">
      <div className="flex items-start justify-between mb-4">
        <h3 className="text-lg font-bold text-[#0C0C20] leading-tight">
          Keahlian
          <br />
          Dibutuhkan
        </h3>
        <span className="bg-[#F3F4F6] text-[#4B5563] text-[11px] font-bold px-3 py-1 rounded-full">
          3 Orang / Tim
        </span>
      </div>
      <p className="text-sm text-[#6B7280] mb-5 leading-relaxed">
        Formasi standar podium untuk divisi User Experience:
      </p>

      <div className="space-y-2 mb-5">
        {skills.roles.map((role) => (
          <div
            key={role}
            className="inline-flex items-center gap-2 bg-[#FEF3C7] border border-[#FDE68A] text-[#92400E] px-3 py-1.5 rounded-full text-xs font-bold w-max"
          >
            {role.includes("Hipster") && "🎨"}
            {role.includes("Hacker") && "💻"}
            {role.includes("Hustler") && "📈"}
            {role}
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-2 mb-6">
        {skills.tools.map((tool) => (
          <span
            key={tool}
            className="bg-gray-50 border border-gray-200 text-[#4B5563] px-3 py-1 rounded-lg text-[11px] font-bold"
          >
            {tool}
          </span>
        ))}
      </div>

      <div className="flex items-start gap-2 bg-[#FFFBEB] p-3 rounded-xl border border-[#FEF3C7] text-xs text-[#92400E] leading-relaxed">
        <div className="w-4 h-4 rounded-full border border-[#92400E] flex items-center justify-center shrink-0 mt-0.5 font-serif font-bold text-[10px]">
          i
        </div>
        <p>{skills.note}</p>
      </div>
    </section>
  );
}

// ============================================================
// COMPONENT: SidebarMetrics
// ============================================================

function SidebarMetrics({ metrics }) {
  return (
    <section className="bg-white rounded-3xl border border-[#E5E7EB] shadow-sm p-6">
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-lg font-bold text-[#0C0C20]">Metrik & Ketentuan</h3>
        <div className="w-6 h-6 rounded-full bg-[#D89201] flex items-center justify-center text-white">
          <Star className="w-3.5 h-3.5 fill-current" />
        </div>
      </div>

      <div className="space-y-3 mb-6">
        <div className="flex items-center gap-4 bg-[#F9FAFB] border border-[#F3F4F6] p-3.5 rounded-xl">
          <div className="w-10 h-10 rounded-full bg-[#FEF3C7] text-[#D89201] flex items-center justify-center shrink-0">
            <Trophy className="w-5 h-5" />
          </div>
          <div>
            <div className="font-bold text-[#0C0C20]">{metrics.prize}</div>
            <div className="text-[11px] text-[#6B7280]">
              Total Hadiah & Dana Pembinaan
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4 bg-[#F9FAFB] border border-[#F3F4F6] p-3.5 rounded-xl">
          <div className="w-10 h-10 rounded-full bg-[#FEF3C7] text-[#D89201] flex items-center justify-center shrink-0">
            <Zap className="w-5 h-5" />
          </div>
          <div>
            <div className="font-bold text-[#0C0C20]">{metrics.points}</div>
            <div className="text-[11px] text-[#6B7280]">
              Poin TAK / Portofolio Kemahasiswaan
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4 bg-[#F9FAFB] border border-[#F3F4F6] p-3.5 rounded-xl">
          <div className="w-10 h-10 rounded-full bg-[#FEF3C7] text-[#D89201] flex items-center justify-center shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <div className="font-bold text-[#0C0C20]">{metrics.maxTeam}</div>
            <div className="text-[11px] text-[#6B7280]">
              Batas Maksimal Anggota per Tim
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4 bg-[#F0FDF4] border border-[#DCFCE7] p-3.5 rounded-xl">
          <div className="w-10 h-10 rounded-full bg-[#D1FAE5] text-[#10B981] flex items-center justify-center shrink-0">
            <Zap className="w-5 h-5" />
          </div>
          <div>
            <div className="font-bold text-[#065F46]">
              {metrics.candidatesReady}
            </div>
            <div className="text-[11px] text-[#047857]">
              Siap Join Lintas Fakultas
            </div>
          </div>
        </div>
      </div>

      <div>
        <h4 className="text-[10px] font-bold text-[#9CA3AF] uppercase tracking-wider mb-3">
          Persyaratan Wajib
        </h4>
        <ul className="space-y-3">
          {metrics.requirements.map((req, i) => (
            <li
              key={i}
              className="flex items-start gap-2.5 text-sm text-[#4B5563] font-medium leading-snug"
            >
              <CheckCircle2 className="w-5 h-5 text-[#10B981] shrink-0" />
              <span>{req}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

// ============================================================
// COMPONENT: SidebarTimeline
// ============================================================

function SidebarTimeline({ timeline }) {
  return (
    <section className="bg-white rounded-3xl border border-[#E5E7EB] shadow-sm p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-bold text-[#0C0C20]">Tahapan & Timeline</h3>
        <Clock className="w-5 h-5 text-[#9CA3AF]" />
      </div>

      <div className="relative pl-3 space-y-6 before:absolute before:inset-y-2 before:left-[17px] before:w-0.5 before:bg-gray-100">
        {timeline.map((step, idx) => (
          <div key={idx} className="relative flex items-start gap-4">
            <div className="relative z-10 shrink-0 mt-1">
              {step.status === "completed" && (
                <div className="w-6 h-6 rounded-full bg-[#10B981] flex items-center justify-center border-4 border-white shadow-sm">
                  <CheckCircle2 className="w-3 h-3 text-white" />
                </div>
              )}
              {step.status === "active" && (
                <div className="w-6 h-6 rounded-full bg-white border-4 border-[#F59E0B] shadow-sm flex items-center justify-center">
                  <Circle className="w-2 h-2 fill-[#F59E0B] text-[#F59E0B]" />
                </div>
              )}
              {step.status === "pending" && (
                <div className="w-6 h-6 rounded-full bg-gray-200 border-4 border-white shadow-sm" />
              )}
            </div>
            <div>
              <h4
                className={`text-sm font-bold ${step.status === "active" ? "text-[#0C0C20]" : "text-[#4B5563]"}`}
              >
                {step.title}
              </h4>

              {step.badge && (
                <div className="inline-block px-2 py-0.5 bg-[#FEE2E2] text-[#DC2626] text-[10px] font-bold rounded mt-1 mb-1">
                  {step.badge}
                </div>
              )}

              <p
                className={`text-[11px] ${step.status === "active" ? "text-[#D89201] font-medium" : "text-[#9CA3AF]"}`}
              >
                {step.date}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

// ============================================================
// MAIN PAGE: CompetitionDetail
// ============================================================

export default function CompetitionDetail() {
  return (
    <div className="min-h-screen w-full max-w-full bg-[#FAFAFA] font-sans pb-16">
      <main className="w-full max-w-full px-4 md:px-8 lg:px-12 py-8">
        {/* Top Breadcrumb & Alerts */}
        <DetailBreadcrumb />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* LEFT COLUMN: Hero & Candidates */}
          <div className="lg:col-span-8 space-y-6">
            <DetailHeroCard data={detailData} />
            <CandidatesSection candidates={mockCandidates} />
          </div>

          {/* RIGHT COLUMN: Sidebar Cards */}
          <div className="lg:col-span-4 space-y-6">
            <SidebarSkills skills={requiredSkills} />
            <SidebarMetrics metrics={metricsData} />
            <SidebarTimeline timeline={timelineData} />
          </div>
        </div>
      </main>
    </div>
  );
}
