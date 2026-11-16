"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import {
  competitionsApi,
  getCurrentUserId,
  invitationsApi,
  matchmakingApi,
} from "@/lib/api";
import {
  Search,
  Trophy,
  ShieldCheck,
  Flame,
  ArrowUpRight,
  UserPlus,
  Hourglass,
  Check,
  ChevronLeft,
  ChevronRight,
  Zap,
  Laptop,
  BarChart3,
  Bot,
  Smartphone,
  TrendingUp,
  PenTool,
  SearchCode,
  Box,
  Lightbulb,
} from "lucide-react";

const roleOptions = [
  { name: "Hacker", label: "Hacker (Dev/Tech)", icon: "🖥️" },
  { name: "Hipster", label: "Hipster (UI/UX)", icon: "🎨" },
  { name: "Hustler", label: "Hustler (Biz/Pitch)", icon: "📈" },
];

const matchmakingMetrics = [
  {
    value: "320+",
    label: "Mahasiswa Open to Collab",
    icon: UserPlus,
    iconContainer: "bg-gray-50 border-gray-100 text-gray-500",
    iconColor: "",
  },
  {
    value: "8 Fakultas",
    label: "Terverifikasi Lintas Disiplin",
    icon: Trophy,
    iconContainer: "bg-amber-50 border-amber-100 text-[#D89201]",
    iconColor: "text-[#D89201]",
  },
  {
    value: "< 3 Menit",
    label: "Rata-rata Waktu Match Tim",
    icon: Hourglass,
    iconContainer: "bg-gray-50 border-gray-100 text-gray-400",
    iconColor: "text-gray-500",
  },
  {
    value: "95%",
    label: "Tim Terbentuk Bebas Free-Rider",
    icon: ShieldCheck,
    iconContainer: "bg-emerald-50 border-emerald-100 text-emerald-500",
    iconColor: "text-emerald-500",
  },
];

const fallbackTeams = [
  {
    id: 1,
    userId: 1,
    competitionId: 1,
    competition: "GEMASTIK XVII • UX DESIGN",
    urgency: "Sisa 2 Hari",
    urgencyDays: 2,
    urgencyColor: "bg-[#FEE2E2] text-[#DC2626] border-red-200",
    teamName: "Tim Nusantara UX",
    leader: "Dimas Pratama",
    leaderMeta: "FIK • DKV",
    faculty: "FIK",
    rating: 4.9,
    description:
      "Mengembangkan prototype aplikasi inklusi disabilitas sensorik. Riset pengguna dan wireframe 80% selesai.",
    neededRoles: ["Butuh 1 Hacker (Frontend React/Flutter)"],
    skills: ["UI/UX Design", "Figma", "Design System", "Prototyping"],
  },
  {
    id: 2,
    userId: 3,
    competitionId: 2,
    competition: "Hackathon Digdaya 2026",
    urgency: "Sisa 5 Hari",
    urgencyDays: 5,
    urgencyColor: "bg-orange-50 text-orange-600 border-orange-100",
    teamName: "ByteForge AI Squad",
    leader: "Raka Aditya",
    leaderMeta: "FIF • Informatika",
    faculty: "FIF",
    rating: 4.9,
    description:
      "Membangun platform smart logistics berbasis LLM dan IoT edge node untuk rantai pasok UMKM.",
    neededRoles: [
      "Butuh 1 Hipster (UI/UX Design)",
      "Butuh 1 Hustler (Pitch & Biz)",
    ],
    skills: ["TypeScript", "NestJS", "React", "PostgreSQL"],
  },
  {
    id: 3,
    userId: 4,
    competitionId: 4,
    competition: "Arkavidia 2026 - Data Analytics",
    urgency: "Sisa 8 Hari",
    urgencyDays: 8,
    urgencyColor: "bg-emerald-50 text-emerald-600 border-emerald-100",
    teamName: "DataVerse Insight",
    leader: "Nadia Kusuma",
    leaderMeta: "FIF • Sains Data",
    faculty: "FIF",
    rating: 5.0,
    description:
      "Analisis prediktif churn nasabah perbankan dengan machine learning pipeline & visualisasi dashboard interaktif.",
    neededRoles: ["Butuh 1 Hustler (Business Case & Pitching)"],
    skills: ["Python", "Machine Learning", "Data Science", "PyTorch"],
  },
  {
    id: 4,
    userId: 2,
    competitionId: 3,
    competition: "LIDM 2026 - Inovasi Pendidikan",
    urgency: "Sisa 7 Hari",
    urgencyDays: 7,
    urgencyColor: "bg-amber-50 text-amber-700 border-amber-200",
    teamName: "EduRasa Kreatif",
    leader: "Sarah Putri Wijaya",
    leaderMeta: "FEB • MBTI",
    faculty: "FEB",
    rating: 4.9,
    description:
      "Platform micro-learning adaptif berbasis gamifikasi untuk akselerasi literasi numerasi sekolah 3T.",
    neededRoles: [
      "Butuh 1 Hacker (Backend / API)",
      "Butuh 1 Hipster (Game Art & UI)",
    ],
    skills: ["Business Case", "Pitching", "Market Research", "Financial Modeling"],
  },
  {
    id: 5,
    userId: 5,
    competitionId: 1,
    competition: "Compfest 17 - Software Eng.",
    urgency: "Sisa 3 Hari",
    urgencyDays: 3,
    urgencyColor: "bg-rose-50 text-rose-600 border-rose-200",
    teamName: "KopiTubruk Devs",
    leader: "Bima Santoso",
    leaderMeta: "FRI • Sistem Informasi",
    faculty: "FRI",
    rating: 4.9,
    description:
      "Solusi edge computing untuk optimasi energi cold storage pelabuhan nelayan tradisional.",
    neededRoles: ["Butuh 1 Hacker (Cloud & DevOps)"],
    skills: ["Product Management", "System Analysis", "Agile Scrum"],
  },
  {
    id: 6,
    userId: 2,
    competitionId: 3,
    competition: "The 15th Nat. Biz Case",
    urgency: "Sisa 12 Hari",
    urgencyDays: 12,
    urgencyColor: "bg-blue-50 text-blue-600 border-blue-100",
    teamName: "StrategiPodium Consulting",
    leader: "Reihan Fauzi",
    leaderMeta: "FEB • Ilmu Komunikasi",
    faculty: "FEB",
    rating: 4.9,
    description:
      "Solusi turnaround strategis untuk ekspansi brand lokal ke pasar ASEAN melalui omni-channel retail.",
    neededRoles: ["Butuh 1 Financial Modeler / Analyst"],
    skills: ["Business Case", "Financial Modeling", "Pitching"],
  },
];

function extractFacultyCode(facultyStr = "") {
  const match = facultyStr.match(/\(([^)]+)\)/);
  if (match) return match[1].toUpperCase();
  const upper = facultyStr.toUpperCase();
  if (upper.includes("INFORMATIKA") || upper.includes("FIF")) return "FIF";
  if (upper.includes("KREATIF") || upper.includes("FIK")) return "FIK";
  if (upper.includes("EKONOMI") || upper.includes("FEB")) return "FEB";
  if (upper.includes("INDUSTRI") || upper.includes("FRI")) return "FRI";
  if (upper.includes("ELEKTRO") || upper.includes("FTE")) return "FTE";
  return facultyStr || "FIF";
}

function deriveNeededRolesFromLeader(roleTitle = "") {
  const lower = roleTitle.toLowerCase();
  if (lower.includes("hipster")) {
    return [
      "Butuh 1 Hacker (Frontend / Backend)",
      "Butuh 1 Hustler (Pitch & Business Case)",
    ];
  }
  if (lower.includes("hacker")) {
    return [
      "Butuh 1 Hipster (UI/UX Design)",
      "Butuh 1 Hustler (Pitch & Biz)",
    ];
  }
  return [
    "Butuh 1 Hacker (Fullstack / AI)",
    "Butuh 1 Hipster (UI/UX Designer)",
  ];
}

export default function MatchmakingPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFaculty, setSelectedFaculty] = useState("Semua Fakultas");
  const [activeSort, setActiveSort] = useState("Rekomendasi Terbaik");
  const [selectedSkills, setSelectedSkills] = useState([]);

  const [selectedRoles, setSelectedRoles] = useState(["Semua Peran"]);

  const [joinedTeams, setJoinedTeams] = useState({});
  const [teams, setTeams] = useState(fallbackTeams);

  useEffect(() => {
    Promise.all([
      matchmakingApi.getCandidates(),
      competitionsApi.getAll().catch(() => []),
    ])
      .then(([users, comps]) => {
        if (!Array.isArray(users) || users.length === 0) return;
        const compList = Array.isArray(comps) && comps.length > 0 ? comps : [];

        const mapped = users.map((u, idx) => {
          const comp = compList[idx % Math.max(1, compList.length)];
          const days = comp?.daysRemaining ?? ((idx % 4) + 2);
          const facCode = extractFacultyCode(u.faculty);
          const urgencyColor =
            days <= 3
              ? "bg-[#FEE2E2] text-[#DC2626] border-red-200"
              : days <= 6
              ? "bg-orange-50 text-orange-600 border-orange-100"
              : "bg-emerald-50 text-emerald-600 border-emerald-100";

          return {
            id: u.id,
            userId: u.id,
            competitionId: comp?.id || 1,
            competition: (
              comp?.title || "GEMASTIK XVII • UX DESIGN"
            ).toUpperCase(),
            urgency: `Sisa ${days} Hari`,
            urgencyDays: days,
            urgencyColor,
            teamName: `Tim Kolaborasi ${u.name.split(" ")[0]}`,
            leader: u.name,
            leaderMeta: `${facCode} • ${u.major || u.roleTitle || "Mahasiswa"}`,
            faculty: facCode,
            rating: Number(u.reputationScore || 4.8),
            description:
              u.bio ||
              "Mencari rekan kolaborasi lintas fakultas yang berkomitmen tinggi untuk kompetisi nasional.",
            neededRoles: deriveNeededRolesFromLeader(u.roleTitle),
            skills: Array.isArray(u.skills) ? u.skills : [],
          };
        });

        setTeams(mapped);
      })
      .catch(() => {});
  }, []);

  const handleJoinTeam = async (team) => {
    const isAlreadyJoined = joinedTeams[team.id];
    setJoinedTeams((prev) => ({
      ...prev,
      [team.id]: !prev[team.id],
    }));

    if (!isAlreadyJoined) {
      try {
        await invitationsApi.sendInvitation({
          senderId: getCurrentUserId(),
          receiverId: team.userId || team.id,
          competitionId: team.competitionId || 1,
          role: team.neededRoles?.[0]?.replace(/^Butuh \d+\s+/i, "") || "Anggota Tim",
          message: `Halo ${team.leader}! Saya tertarik bergabung ke ${team.teamName} untuk kompetisi ${team.competition}. Mari berkolaborasi!`,
        });
      } catch {
        // Tetap tampilkan status terkirim di UI
      }
    }
  };

  const toggleSkill = (skillName) => {
    setSelectedSkills((prev) =>
      prev.includes(skillName)
        ? prev.filter((s) => s !== skillName)
        : [...prev, skillName]
    );
  };

  // Pemilihan Peran
  const handleRoleClick = (role) => {
    if (role === "Semua Peran") {
      setSelectedRoles(["Semua Peran"]);
    } else {
      setSelectedRoles((prev) => {
        const filtered = prev.filter((r) => r !== "Semua Peran");
        if (filtered.includes(role)) {
          const nextRoles = filtered.filter((r) => r !== role);
          return nextRoles.length === 0 ? ["Semua Peran"] : nextRoles;
        } else {
          return [...filtered, role];
        }
      });
    }
  };

  const skillsList = [
    { name: "UI/UX Figma", icon: Zap },
    { name: "React.js / Next.js", icon: Laptop },
    { name: "Pitch Deck & BMC", icon: BarChart3 },
    { name: "Python / PyTorch", icon: Bot },
    { name: "Flutter & Mobile", icon: Smartphone },
    { name: "Financial Model", icon: TrendingUp },
    { name: "Copywriting & KTI", icon: PenTool },
    { name: "User Research", icon: SearchCode },
    { name: "Blender 3D", icon: Box },
  ];

  const filteredTeams = teams.filter((team) => {
    const matchFaculty = selectedFaculty === "Semua Fakultas" || team.faculty === selectedFaculty;

    // Filter Peran
    let matchRole = true;
    if (!selectedRoles.includes("Semua Peran")) {
      matchRole = team.neededRoles.some((needed) => {
        const lowerNeeded = needed.toLowerCase();
        return selectedRoles.some((role) => {
          if (role === "Hacker") return lowerNeeded.includes("hacker");
          if (role === "Hipster") return lowerNeeded.includes("hipster");
          if (role === "Hustler") return lowerNeeded.includes("hustler");
          return false;
        });
      });
    }

    // Filter Search 
    let matchSearch = true;
    if (searchQuery.trim() !== "") {
      const query = searchQuery.toLowerCase().trim();
      const haystack = [
        team.teamName,
        team.leader,
        team.leaderMeta,
        team.competition,
        team.description,
        ...(team.neededRoles || []),
        ...(team.skills || []),
      ]
        .join(" ")
        .toLowerCase();
      matchSearch = haystack.includes(query);
    }

    // Filter Skill Tags (jika dipilih)
    let matchSkill = true;
    if (selectedSkills.length > 0) {
      const teamHaystack = [
        team.description,
        ...(team.neededRoles || []),
        ...(team.skills || []),
      ]
        .join(" ")
        .toLowerCase();
      matchSkill = selectedSkills.some((skillLabel) =>
        skillLabel
          .toLowerCase()
          .split(/[\s/&]+/)
          .filter((token) => token.length >= 2)
          .some((token) => teamHaystack.includes(token))
      );
    }

    return matchFaculty && matchRole && matchSearch && matchSkill;
  });

  // sorting tim
  const sortedTeams = [...filteredTeams].sort((a, b) => {
    if (activeSort === "Rating Tertinggi") {
      return b.rating - a.rating;
    } else if (activeSort === "Paling Cepat Respon") {
      return a.urgencyDays - b.urgencyDays;
    } else {
      return a.id - b.id;
    }
  });

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#0C0C20] flex flex-col justify-between selection:bg-[#FEDC8A]">
      <Navbar active="matchmaking" inboxCount={3} />

      <main className="w-full max-w-7xl mx-auto px-4 md:px-8 lg:px-12 py-4">
        
        {/* button Matchmaking */}
        <div className="mb-6">
          <div className="flex items-center gap-1 text-xs font-bold text-[#D89201] tracking-wider uppercase mb-1">
            <Link href="/matchmaking" className="hover:underline">MATCHMAKING</Link>
            <span className="text-[#D89201]">&gt;</span>
          </div>

          {/* Search bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mt-3">
            <div className="flex items-center gap-3 w-full sm:w-auto">

              <div className="relative flex-1 sm:w-72">
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Cari keahlian (Figma, Next.js, BMC)"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-white border border-gray-200 text-xs rounded-full pl-9 pr-4 py-2.5 focus:outline-none focus:border-[#0C0C20] w-full transition-all shadow-2xs"
                />
              </div>

              {/* Pilih Fakultas */}
              <div className="relative">
                <select
                  value={selectedFaculty}
                  onChange={(e) => setSelectedFaculty(e.target.value)}
                  className="bg-white border border-gray-200 text-xs rounded-full px-4 py-2.5 text-gray-700 font-medium focus:outline-none focus:border-[#0C0C20] cursor-pointer shadow-2xs appearance-none pr-8"
                >
                  <option value="Semua Fakultas">Semua Fakultas (Terbuka)</option>
                  <option value="FIF">FIF (Fakultas Informatika)</option>
                  <option value="FIK">FIK (Industri Kreatif)</option>
                  <option value="FEB">FEB (Ekonomi & Bisnis)</option>
                  <option value="FTE">FTE (Teknik Elektro)</option>
                </select>
                <span className="text-gray-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-xs">▼</span>
              </div>
            </div>

            {/* button pilih peran */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
              <button
                type="button"
                onClick={() => handleRoleClick("Semua Peran")}
                className={`text-xs font-bold px-4 py-2 rounded-full transition-all cursor-pointer border ${
                  selectedRoles.includes("Semua Peran")
                    ? "bg-[#0C0C20] text-white border-[#0C0C20] shadow-xs"
                    : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50"
                }`}
              >
                Semua Peran
              </button>

              {roleOptions.map(({ name, label, icon }) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => handleRoleClick(name)}
                  className={`text-xs font-semibold px-4 py-2 rounded-full transition-all cursor-pointer border flex items-center gap-1.5 ${
                    selectedRoles.includes(name)
                      ? "bg-[#0C0C20] text-white border-[#0C0C20] shadow-xs font-bold"
                      : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50"
                  }`}
                >
                  <span>{icon}</span> {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          <div className="lg:col-span-8 space-y-6">
            
            <section className="bg-[#0C0C20] rounded-[28px] p-6 sm:p-8 text-white relative overflow-hidden shadow-sm flex flex-col justify-between">
              <div className="absolute -top-20 -right-20 w-80 h-80 bg-[#D89201]/10 rounded-full blur-3xl pointer-events-none" />

              <div className="relative z-10">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/10 text-[#FEDC8A] text-[11px] font-semibold tracking-wide mb-3">
                  <span>⚡</span> Cross-Faculty Synergy
                </div>

                <h2 className="text-xl sm:text-2xl md:text-3xl font-extrabold tracking-tight text-white mb-3 leading-snug">
                  TEMUKAN REKAN LINTAS FAKULTAS TANPA CANGGUNG →
                </h2>

                <p className="text-gray-300 text-xs sm:text-sm leading-relaxed max-w-xl mb-6">
                  Bypass rasa canggung via DM medsos. Ajak mahasiswa berprestasi lintas jurusan dengan validasi portofolio nyata dan skor Rapor Kolaborasi terpercaya.
                </p>
              </div>

              <div className="relative z-10 flex items-center justify-between pt-4 border-t border-white/10">
                <div className="flex -space-x-2">
                  {[
                    ["photo-1534528741775-53994a69daeb", "bg-amber-200"],
                    ["photo-1539571696357-5a69c17a67c6", "bg-blue-200"],
                    ["photo-1517841905240-472988babdf9", "bg-rose-200"],
                  ].map(([photo, background]) => (
                    <div key={photo} className={`w-8 h-8 rounded-full ring-2 ring-[#0C0C20] overflow-hidden ${background}`}>
                      <img
                        src={`https://images.unsplash.com/${photo}?w=100&auto=format&fit=crop&q=80`}
                        alt="User"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ))}
                </div>
                <div>
                  <span className="text-xs text-[#FEDC8A] font-bold">+320 Mahasiswa</span>
                  <div className="text-[11px] text-gray-400">Siap Join Tim Lomba</div>
                </div>
              </div>
            </section>

            {/* Header Team card */}
            <div className="pt-2">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                <div>
                  <h3 className="text-lg font-extrabold text-[#0C0C20]">Direktori Kolaborator Unggulan</h3>
                  <p className="text-xs text-gray-500">
                    Fakultas: <strong className="text-[#D89201]">{selectedFaculty}</strong> | Peran: <strong className="text-[#D89201]">{selectedRoles.join(", ")}</strong> {searchQuery && `| Pencarian: "${searchQuery}"`}
                  </p>
                </div>

                {/* sorting urutan */}
                <div className="flex items-center gap-2.5">
                  <span className="text-xs font-medium text-gray-500">Urutkan:</span>
                  <div className="bg-white border border-gray-200 p-1 rounded-full flex items-center text-xs font-semibold shadow-2xs">
                    {["Rekomendasi Terbaik", "Rating Tertinggi", "Paling Cepat Respon"].map((sortOption) => {
                      const isActive = activeSort === sortOption;
                      return (
                        <button
                          key={sortOption}
                          type="button"
                          onClick={() => setActiveSort(sortOption)}
                          className={`px-4 py-2 rounded-full transition-all cursor-pointer text-center leading-tight ${
                            isActive
                              ? "bg-[#0C0C20] text-white font-bold shadow-xs"
                              : "text-gray-700 hover:text-black font-medium"
                          }`}
                        >
                          {sortOption}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="inline-flex items-center gap-1.5 bg-[#E6F9F0] text-[#10B981] border border-[#A7F3D0] text-xs font-semibold px-3 py-1.5 rounded-full mb-4">
                <span>🟢</span> {sortedTeams.length} Tim Siap Kolaborasi Ditemukan
              </div>
            </div>

            {/* hasil fitur search */}
            {sortedTeams.length === 0 ? (
              <div className="bg-white rounded-2xl p-12 text-center border border-gray-100 shadow-sm">
                <p className="text-sm font-bold text-gray-600">Tidak ada tim yang ditemukan untuk pencarian {searchQuery}.</p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedFaculty("Semua Fakultas");
                    setSelectedRoles(["Semua Peran"]);
                    setSearchQuery("");
                  }}
                  className="mt-3 bg-[#D89201] text-[#0C0C20] font-bold text-xs px-4 py-2 rounded-full cursor-pointer"
                >
                  Reset Filter & Pencarian
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {sortedTeams.map((team) => {
                  const isJoined = joinedTeams[team.id];
                  return (
                    <article key={team.id} className="bg-white rounded-[24px] p-5 border border-gray-100 shadow-sm flex flex-col justify-between hover:border-gray-200 transition-all">
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span className="text-[10px] font-bold text-gray-400 tracking-wider uppercase">
                            {team.competition}
                          </span>
                          <span className={`inline-flex items-center gap-1 border text-[10px] font-bold px-2 py-0.5 rounded-full ${team.urgencyColor}`}>
                            <Hourglass className="w-3 h-3" />
                            {team.urgency}
                          </span>
                        </div>

                        <h4 className="text-sm font-bold text-[#0C0C20] mb-1">{team.teamName}</h4>
                        <div className="text-[11px] text-gray-500 mb-2.5">
                          Ketua: <span className="font-semibold text-[#0C0C20]">{team.leader}</span> • {team.leaderMeta} <span className="text-amber-500 font-bold ml-1">★ {team.rating.toFixed(1)}</span>
                        </div>

                        <p className="text-xs text-gray-600 leading-relaxed mb-4">
                          {team.description}
                        </p>

                        <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">
                          Posisi Dibutuhkan:
                        </div>
                        <div className="flex flex-wrap gap-1.5 mb-4">
                          {team.neededRoles.map((role) => (
                            <span
                              key={role}
                              className="bg-[#FEDC8A] text-[#0C0C20] text-[10px] font-bold px-2.5 py-1 rounded-full border border-amber-200/50"
                            >
                              {role}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center justify-between text-[11px] text-gray-400 pt-3 border-t border-gray-100 mb-3">
                          <span>Formasi: 2/3 Anggota</span>
                          <div className="flex -space-x-1.5">
                            <div className="w-6 h-6 rounded-full bg-amber-200 ring-2 ring-white overflow-hidden">
                              <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=50&auto=format&fit=crop&q=80" alt="Avatar" className="w-full h-full object-cover" />
                            </div>
                            <div className="w-6 h-6 rounded-full bg-blue-200 ring-2 ring-white overflow-hidden">
                              <img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=50&auto=format&fit=crop&q=80" alt="Avatar" className="w-full h-full object-cover" />
                            </div>
                            <div className="w-6 h-6 rounded-full bg-amber-100 ring-2 ring-white flex items-center justify-center text-[9px] font-bold text-amber-800">
                              ?
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleJoinTeam(team)}
                          className={`w-full font-bold text-xs py-2.5 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                            isJoined
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : "bg-[#D89201] hover:bg-[#FEC008] text-[#0C0C20] shadow-2xs"
                          }`}
                        >
                          <UserPlus className="w-3.5 h-3.5" />
                          <span>{isJoined ? "Undangan Terkirim ✓" : "Gabung Tim"}</span>
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {/* Pagination Bawah */}
            <div className="bg-white rounded-2xl p-4 border border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-sm mt-6">
              <span className="text-xs text-gray-500 font-medium">
                Menampilkan <strong className="text-[#0C0C20]">{sortedTeams.length}</strong> dari <strong className="text-[#0C0C20]">320</strong> Mahasiswa Terverifikasi
              </span>

              <div className="flex items-center gap-1">
                <button type="button" className="w-8 h-8 rounded-lg border border-gray-200 flex items-center justify-center text-gray-400 hover:bg-gray-50">
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button type="button" className="w-8 h-8 rounded-lg bg-[#D89201] text-[#0C0C20] font-bold text-xs flex items-center justify-center shadow-2xs">
                  1
                </button>
                <button type="button" className="w-8 h-8 rounded-lg border border-gray-200 text-gray-700 font-medium text-xs flex items-center justify-center hover:bg-gray-50">
                  2
                </button>
                <button type="button" className="w-8 h-8 rounded-lg border border-gray-200 text-gray-700 font-medium text-xs flex items-center justify-center hover:bg-gray-50">
                  3
                </button>
                <span className="px-1 text-gray-400">...</span>
                <button type="button" className="w-8 h-8 rounded-lg border border-gray-200 text-gray-700 font-medium text-xs flex items-center justify-center hover:bg-gray-50">
                  12
                </button>
                <button type="button" className="w-8 h-8 rounded-lg border border-gray-200 flex items-center justify-center text-gray-700 hover:bg-gray-50">
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

          </div>

          <div className="lg:col-span-4 space-y-6">
            {/* banner pilih skill */}
            <article className="bg-white rounded-[28px] p-6 border border-gray-100 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="bg-[#0C0C20] text-white text-[10px] font-bold px-3 py-1.5 rounded-full flex items-center gap-1.5">
                    <Flame className="w-3 h-3 text-amber-400 fill-amber-400" /> Skill Paling Dicari Pekan Ini
                  </span>
                  <span className="text-[10px] text-gray-400 font-semibold">24+ Kategori</span>
                </div>

                <h3 className="text-sm font-extrabold text-[#0C0C20] mb-1">
                  Kombinasi Kunci Juara Podium
                </h3>
                <p className="text-[11px] text-gray-500 mb-4 leading-relaxed">
                  Pilih keahlian di bawah untuk memfilter talenta spesifik secara instan:
                </p>
                
                {/* Daftar Tombol Skill Multi-Select */}
                <div className="flex flex-wrap gap-2">
                  {skillsList.map((skill) => {
                    const isSelected = selectedSkills.includes(skill.name);
                    const IconComponent = skill.icon;
                    return (
                      <button
                        key={skill.name}
                        type="button"
                        onClick={() => toggleSkill(skill.name)}
                        className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-3 py-1.5 rounded-full transition-all cursor-pointer ${
                          isSelected
                            ? "bg-[#FEDC8A] text-[#0C0C20] border-2 border-[#D89201] shadow-2xs"
                            : "bg-[#FEDC8A]/60 hover:bg-[#FEDC8A] text-[#0C0C20] border border-amber-200/80"
                        }`}
                      >
                        <IconComponent className="w-3.5 h-3.5 text-gray-800" />
                        <span>{skill.name}</span>
                        {isSelected && <Check className="w-3.5 h-3.5 text-[#0C0C20] font-extrabold ml-0.5" />}
                      </button>
                    );
                  })}
                  
                  <button
                    type="button"
                    className="bg-gray-100 hover:bg-gray-200 text-gray-700 text-[11px] font-semibold px-3 py-1.5 rounded-full transition-colors cursor-pointer"
                  >
                    +15 Skill Lainnya...
                  </button>
                </div>
              </div>

              <div className="pt-4 mt-5 border-t border-gray-100 text-[11px] text-gray-400 flex items-center gap-1.5">
                <Lightbulb className="w-4 h-4 text-amber-500 shrink-0" />
                <span>Klik beberapa keahlian untuk memfilter instan seluruh profil di bawah.</span>
              </div>
            </article>

            {/* banner metrix matchmaking */}
            <aside className="bg-white rounded-[28px] p-6 border border-gray-100 shadow-sm space-y-5">
              <div className="flex items-center justify-between pb-1">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse" />
                  <h3 className="font-bold text-xs text-[#0C0C20]">Metrik Matchmaking</h3>
                </div>
                <span className="bg-[#E6F9F0] text-[#10B981] text-[10px] font-semibold px-2.5 py-0.5 rounded-full">
                  Live Update
                </span>
              </div>

              <p className="text-[11px] text-gray-500 leading-relaxed">
                Aktivitas kolaboratif antar fakultas terintegrasi se-kampus hari ini:
              </p>

              {matchmakingMetrics.map(({ value, label, icon: Icon, iconContainer, iconColor }, index) => (
                <div key={label}>
                  {index > 0 && <div className="border-t border-gray-100 mb-5" />}
                  <div className="flex items-center justify-between pt-1">
                    <div>
                      <div className="text-3xl font-extrabold text-[#0C0C20] tracking-tight">{value}</div>
                      <div className="text-xs text-gray-500 mt-0.5">{label}</div>
                    </div>
                    <div className={`w-10 h-10 rounded-full border flex items-center justify-center ${iconContainer}`}>
                      <Icon className={`w-4 h-4 ${iconColor}`} />
                    </div>
                  </div>
                </div>
              ))}

              <div className="p-3 bg-[#E6F9F0] border border-[#A7F3D0] rounded-xl text-[11px] text-emerald-900 leading-relaxed mt-4">
                🛡️ <strong className="font-bold">Sistem Anti-Free-Rider:</strong> Rekam jejak kontribusi dikunci melalui evaluasi sejawat tim otomatis di akhir perlombaan.
              </div>
            </aside>

            {/* banner undangan inbox */}
            <article className="bg-[#FEDC8A] rounded-[24px] p-6 text-[#0C0C20] shadow-sm relative overflow-hidden border border-amber-200/60">
              <div className="inline-block bg-[#0C0C20] text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full mb-2">
                MANAGEMENT TIM
              </div>
              <h3 className="font-bold text-base text-[#0C0C20] mb-1">
                Sudah Menerima Undangan?
              </h3>
              <p className="text-xs text-[#0C0C20]/80 leading-relaxed mb-5">
                Cek pesan masuk dari ketua tim lomba lain dan konfirmasi ketersediaanmu secara formal dalam 1 klik tanpa rasa canggung.
              </p>

              <Link
                href="/inbox"
                className="bg-[#0C0C20] hover:bg-gray-800 text-white text-xs font-bold py-3 px-4 rounded-xl w-full text-center transition-colors cursor-pointer shadow-sm flex items-center justify-center gap-1.5"
              >
                <span>Buka Inbox Undangan (3)</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </article>

          </div>
        </div>
      </main>

      <footer className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 text-xs text-gray-400 text-center sm:text-left border-t border-gray-200/50 mt-12">
        © 2026 SobatPodium. Platform Agregator Kompetisi Mahasiswa Indonesia
      </footer>
    </div>
  );
}
