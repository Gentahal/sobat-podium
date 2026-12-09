"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import InviteModal from "@/components/modals/InviteModal";
import AiTeammateMatcher from "@/components/matchmaking/AiTeammateMatcher";
import {
  formatRating,
  invitationsApi,
  matchmakingApi,
  unwrapList,
} from "@/lib/api";
import { useAuth } from "@/lib/useAuth";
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
  Lightbulb,
} from "lucide-react";

const PAGE_SIZE = 10;
const ALL_FACULTY = "Semua Fakultas";
const ALL_ROLES = "Semua Peran";
const SKILL_PREVIEW_COUNT = 9;

const roleOptions = [
  { name: "Hacker", label: "Hacker (Dev/Tech)", icon: "🖥️" },
  { name: "Hipster", label: "Hipster (UI/UX)", icon: "🎨" },
  { name: "Hustler", label: "Hustler (Biz/Pitch)", icon: "📈" },
];

const SORT_OPTIONS = ["Rekomendasi Terbaik", "Rating Tertinggi", "Nama A–Z"];

const FALLBACK_AVATAR =
  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80";

function extractFacultyCode(facultyStr = "") {
  const match = facultyStr.match(/\(([^)]+)\)/);
  return match ? match[1].toUpperCase() : facultyStr;
}

function portfolioCount(links) {
  return links ? Object.values(links).filter(Boolean).length : 0;
}

export default function MatchmakingPage() {
  const { ready } = useAuth();

  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFaculty, setSelectedFaculty] = useState(ALL_FACULTY);
  const [activeSort, setActiveSort] = useState(SORT_OPTIONS[0]);
  const [selectedSkills, setSelectedSkills] = useState([]);
  const [selectedRoles, setSelectedRoles] = useState([ALL_ROLES]);
  const [openOnly, setOpenOnly] = useState(false);
  const [page, setPage] = useState(1);
  const [showAllSkills, setShowAllSkills] = useState(false);

  const [filterOptions, setFilterOptions] = useState({
    faculties: [],
    skills: [],
    roleGroups: [],
    roles: [],
  });
  const [students, setStudents] = useState([]);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1, total: 0 });
  const [result, setResult] = useState({ key: null, error: "" });
  const [openTotal, setOpenTotal] = useState(null);
  const [pendingInbox, setPendingInbox] = useState(null);

  const [inviteTarget, setInviteTarget] = useState(null);
  // Konteks undangan dari AI Matcher: { role, note }
  const [inviteContext, setInviteContext] = useState(null);
  const [invitedIds, setInvitedIds] = useState({});

  const openInvite = (candidate, context = null) => {
    setInviteContext(context);
    setInviteTarget(candidate);
  };

  // Opsi filter dropdown + metrik pendukung
  useEffect(() => {
    if (!ready) return;
    matchmakingApi
      .getFilters()
      .then((res) =>
        setFilterOptions({
          faculties: res?.faculties || [],
          skills: res?.skills || [],
          roleGroups: res?.roleGroups || [],
          roles: res?.roles || [],
        })
      )
      .catch(() => {});

    matchmakingApi
      .getCandidates({ openOnly: true, limit: 1 })
      .then((res) => setOpenTotal(unwrapList(res).meta.total))
      .catch(() => {});

    invitationsApi
      .getInbox("pending")
      .then((res) => setPendingInbox(res?.summary?.pendingIncomingCount ?? 0))
      .catch(() => {});
  }, [ready]);

  // Debounce input pencarian → query server
  useEffect(() => {
    const t = setTimeout(() => {
      const next = searchInput.trim();
      setSearchQuery(next);
      if (next !== searchQuery) setPage(1);
    }, 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput]);

  const activeRoles = selectedRoles.filter((r) => r !== ALL_ROLES);

  // API menerima satu nilai role & skill; kombinasi >1 disaring di sisi klien
  const params = {
    page,
    limit: PAGE_SIZE,
    search: searchQuery || undefined,
    faculty: selectedFaculty !== ALL_FACULTY ? selectedFaculty : undefined,
    role: activeRoles.length === 1 ? activeRoles[0] : undefined,
    skill: selectedSkills.length === 1 ? selectedSkills[0] : undefined,
    openOnly: openOnly ? true : undefined,
  };
  const requestKey = JSON.stringify(params);

  const fetchStudents = useCallback((key) => {
    return matchmakingApi
      .getCandidates(JSON.parse(key))
      .then((res) => {
        const { data, meta: listMeta } = unwrapList(res);
        setStudents(data);
        setMeta(listMeta);
        setResult({ key, error: "" });
      })
      .catch((err) => {
        setResult({
          key,
          error: err?.message || "Gagal memuat direktori mahasiswa.",
        });
      });
  }, []);

  useEffect(() => {
    if (ready) fetchStudents(requestKey);
  }, [ready, requestKey, fetchStudents]);

  const status =
    result.key !== requestKey ? "loading" : result.error ? "error" : "loaded";
  const errorMessage = result.error;

  const resetToFirstPage = () => setPage(1);

  const toggleSkill = (skillName) => {
    resetToFirstPage();
    setSelectedSkills((prev) =>
      prev.includes(skillName)
        ? prev.filter((s) => s !== skillName)
        : [...prev, skillName]
    );
  };

  const handleRoleClick = (role) => {
    resetToFirstPage();
    if (role === ALL_ROLES) {
      setSelectedRoles([ALL_ROLES]);
      return;
    }
    setSelectedRoles((prev) => {
      const filtered = prev.filter((r) => r !== ALL_ROLES);
      if (filtered.includes(role)) {
        const nextRoles = filtered.filter((r) => r !== role);
        return nextRoles.length === 0 ? [ALL_ROLES] : nextRoles;
      }
      return [...filtered, role];
    });
  };

  const resetFilters = () => {
    resetToFirstPage();
    setSelectedFaculty(ALL_FACULTY);
    setSelectedRoles([ALL_ROLES]);
    setSelectedSkills([]);
    setSearchInput("");
    setSearchQuery("");
    setOpenOnly(false);
  };

  // Saringan tambahan di klien untuk multi-role / multi-skill
  const filteredStudents = students.filter((s) => {
    const roleTitle = (s.roleTitle || "").toLowerCase();
    const matchRole =
      activeRoles.length <= 1 ||
      activeRoles.some((r) => roleTitle.includes(r.toLowerCase()));
    const skillSet = (s.skills || []).map((k) => k.toLowerCase());
    const matchSkill =
      selectedSkills.length <= 1 ||
      selectedSkills.some((k) => skillSet.includes(k.toLowerCase()));
    return matchRole && matchSkill;
  });

  const sortedStudents = [...filteredStudents].sort((a, b) => {
    if (activeSort === "Rating Tertinggi") {
      return Number(b.reputationScore) - Number(a.reputationScore);
    }
    if (activeSort === "Nama A–Z") {
      return a.name.localeCompare(b.name);
    }
    return 0; // urutan server: Open to Collaborate → reputasi
  });

  const visibleSkills = showAllSkills
    ? filterOptions.skills
    : filterOptions.skills.slice(0, SKILL_PREVIEW_COUNT);

  const pageNumbers = Array.from({ length: meta.totalPages || 1 }, (_, i) => i + 1);

  const matchmakingMetrics = [
    {
      value: typeof openTotal === "number" ? String(openTotal) : "-",
      label: "Mahasiswa Open to Collab",
      icon: UserPlus,
      iconContainer: "bg-gray-50 border-gray-100 text-gray-500",
      iconColor: "",
    },
    {
      value: `${filterOptions.faculties.length} Fakultas`,
      label: "Terverifikasi Lintas Disiplin",
      icon: Trophy,
      iconContainer: "bg-amber-50 border-amber-100 text-[#D89201]",
      iconColor: "text-[#D89201]",
    },
    {
      value: String(filterOptions.skills.length),
      label: "Ragam Skill Terdaftar",
      icon: Hourglass,
      iconContainer: "bg-gray-50 border-gray-100 text-gray-400",
      iconColor: "text-gray-500",
    },
    {
      value: String(meta.total),
      label: "Mahasiswa Sesuai Filter",
      icon: ShieldCheck,
      iconContainer: "bg-emerald-50 border-emerald-100 text-emerald-500",
      iconColor: "text-emerald-500",
    },
  ];

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#0C0C20] flex flex-col justify-between selection:bg-[#FEDC8A]">
      <Navbar active="matchmaking" />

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
                  placeholder="Cari nama, jurusan, bio, atau skill"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  className="bg-white border border-gray-200 text-xs rounded-full pl-9 pr-4 py-2.5 focus:outline-none focus:border-[#0C0C20] w-full transition-all shadow-2xs"
                />
              </div>

              {/* Pilih Fakultas */}
              <div className="relative">
                <select
                  value={selectedFaculty}
                  onChange={(e) => {
                    resetToFirstPage();
                    setSelectedFaculty(e.target.value);
                  }}
                  className="bg-white border border-gray-200 text-xs rounded-full px-4 py-2.5 text-gray-700 font-medium focus:outline-none focus:border-[#0C0C20] cursor-pointer shadow-2xs appearance-none pr-8 max-w-[220px]"
                >
                  <option value={ALL_FACULTY}>Semua Fakultas (Terbuka)</option>
                  {filterOptions.faculties.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
                <span className="text-gray-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-xs">▼</span>
              </div>
            </div>

            {/* button pilih peran */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
              <button
                type="button"
                onClick={() => handleRoleClick(ALL_ROLES)}
                className={`text-xs font-bold px-4 py-2 rounded-full transition-all cursor-pointer border ${
                  selectedRoles.includes(ALL_ROLES)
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

            <section className="bg-[#0C0C20] rounded-[28px] p-6 sm:p-8 text-white relative overflow-clip shadow-sm flex flex-col justify-between">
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
                  <span className="text-xs text-[#FEDC8A] font-bold">
                    {typeof openTotal === "number" ? `${openTotal} Mahasiswa` : "Mahasiswa"}
                  </span>
                  <div className="text-[11px] text-gray-400">Siap Join Tim Lomba</div>
                </div>
              </div>
            </section>

            {/* AI Teammate Matcher (US-05.1) */}
            <AiTeammateMatcher invitedIds={invitedIds} onInvite={openInvite} />

            {/* Header kartu kolaborator */}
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
                    {SORT_OPTIONS.map((sortOption) => {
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

              <div className="flex flex-wrap items-center gap-2 mb-4">
                <div className="inline-flex items-center gap-1.5 bg-[#E6F9F0] text-[#10B981] border border-[#A7F3D0] text-xs font-semibold px-3 py-1.5 rounded-full">
                  <span>🟢</span> {status === "loaded" ? meta.total : "…"} Mahasiswa Ditemukan
                </div>
                <button
                  type="button"
                  onClick={() => {
                    resetToFirstPage();
                    setOpenOnly((v) => !v);
                  }}
                  className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full border transition-all cursor-pointer ${
                    openOnly
                      ? "bg-[#0C0C20] text-white border-[#0C0C20]"
                      : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50"
                  }`}
                >
                  {openOnly && <Check className="w-3.5 h-3.5" />}
                  Hanya Open to Collaborate
                </button>
              </div>
            </div>

            {/* hasil fitur search */}
            {status === "loading" ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="bg-white rounded-[24px] p-5 border border-gray-100 shadow-sm h-56 animate-pulse" />
                ))}
              </div>
            ) : status === "error" ? (
              <div className="bg-white rounded-2xl p-12 text-center border border-red-100 shadow-sm">
                <p className="text-sm font-bold text-red-600">{errorMessage}</p>
                <button
                  type="button"
                  onClick={() => fetchStudents(requestKey)}
                  className="mt-3 bg-[#D89201] text-[#0C0C20] font-bold text-xs px-4 py-2 rounded-full cursor-pointer"
                >
                  Coba Lagi
                </button>
              </div>
            ) : sortedStudents.length === 0 ? (
              <div className="bg-white rounded-2xl p-12 text-center border border-gray-100 shadow-sm">
                <p className="text-sm font-bold text-gray-600">
                  Tidak ada mahasiswa yang ditemukan{searchQuery ? ` untuk pencarian "${searchQuery}"` : ""}.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-3 bg-[#D89201] text-[#0C0C20] font-bold text-xs px-4 py-2 rounded-full cursor-pointer"
                >
                  Reset Filter & Pencarian
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {sortedStudents.map((student) => {
                  const isInvited = invitedIds[student.id];
                  const isOpen = Boolean(student.openToCollaborate);
                  return (
                    <article key={student.id} className="bg-white rounded-[24px] p-5 border border-gray-100 shadow-sm flex flex-col justify-between hover:border-gray-200 transition-all">
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span className="text-[10px] font-bold text-gray-400 tracking-wider uppercase line-clamp-1">
                            {student.faculty}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 border text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                              isOpen
                                ? "bg-emerald-50 text-emerald-600 border-emerald-100"
                                : "bg-gray-100 text-gray-500 border-gray-200"
                            }`}
                          >
                            <span className={`w-1.5 h-1.5 rounded-full ${isOpen ? "bg-[#10B981]" : "bg-gray-400"}`} />
                            {isOpen ? "Open to Collab" : "Not Available"}
                          </span>
                        </div>

                        <Link href={`/profil/${student.id}`} className="flex items-center gap-2.5 mb-2 group">
                          <div className="w-10 h-10 rounded-full overflow-hidden bg-amber-100 shrink-0">
                            <img
                              src={student.avatarUrl || FALLBACK_AVATAR}
                              alt={student.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div>
                            <h4 className="text-sm font-bold text-[#0C0C20] group-hover:text-[#D89201] transition-colors">{student.name}</h4>
                            <div className="text-[11px] text-gray-500">
                              {extractFacultyCode(student.faculty)} • {student.major || "-"} <span className="text-amber-500 font-bold ml-1">★ {formatRating(student.reputationScore)}</span>
                            </div>
                          </div>
                        </Link>

                        <p className="text-xs text-gray-600 leading-relaxed mb-4 line-clamp-3">
                          {student.bio || "Belum menulis bio."}
                        </p>

                        <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">
                          Peran &amp; Keahlian:
                        </div>
                        <div className="flex flex-wrap gap-1.5 mb-4">
                          {student.roleTitle && (
                            <span className="bg-[#0C0C20] text-white text-[10px] font-bold px-2.5 py-1 rounded-full">
                              {student.roleTitle}
                            </span>
                          )}
                          {(student.skills || []).slice(0, 4).map((skill) => (
                            <span
                              key={skill}
                              className="bg-[#FEDC8A] text-[#0C0C20] text-[10px] font-bold px-2.5 py-1 rounded-full border border-amber-200/50"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center justify-between text-[11px] text-gray-400 pt-3 border-t border-gray-100 mb-3">
                          <span>{portfolioCount(student.portfolioLinks)} Tautan Portofolio</span>
                          <Link href={`/profil/${student.id}`} className="font-semibold text-[#0C0C20] hover:text-[#D89201] flex items-center gap-0.5">
                            Lihat Profil <ArrowUpRight className="w-3 h-3" />
                          </Link>
                        </div>

                        <button
                          type="button"
                          disabled={!isOpen || isInvited}
                          onClick={() => openInvite(student)}
                          className={`w-full font-bold text-xs py-2.5 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 disabled:cursor-default ${
                            isInvited
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : isOpen
                              ? "bg-[#D89201] hover:bg-[#FEC008] text-[#0C0C20] shadow-2xs"
                              : "bg-gray-100 text-gray-400"
                          }`}
                        >
                          <UserPlus className="w-3.5 h-3.5" />
                          <span>
                            {isInvited ? "Undangan Terkirim ✓" : isOpen ? "Undang ke Tim" : "Sedang Tidak Tersedia"}
                          </span>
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
                Menampilkan <strong className="text-[#0C0C20]">{sortedStudents.length}</strong> dari <strong className="text-[#0C0C20]">{meta.total}</strong> Mahasiswa Terverifikasi
              </span>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="w-8 h-8 rounded-lg border border-gray-200 flex items-center justify-center text-gray-400 hover:bg-gray-50 disabled:opacity-40 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                {pageNumbers.map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setPage(n)}
                    className={
                      n === page
                        ? "w-8 h-8 rounded-lg bg-[#D89201] text-[#0C0C20] font-bold text-xs flex items-center justify-center shadow-2xs"
                        : "w-8 h-8 rounded-lg border border-gray-200 text-gray-700 font-medium text-xs flex items-center justify-center hover:bg-gray-50 cursor-pointer"
                    }
                  >
                    {n}
                  </button>
                ))}
                <button
                  type="button"
                  disabled={page >= (meta.totalPages || 1)}
                  onClick={() => setPage((p) => p + 1)}
                  className="w-8 h-8 rounded-lg border border-gray-200 flex items-center justify-center text-gray-700 hover:bg-gray-50 disabled:opacity-40 cursor-pointer"
                >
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
                  <span className="text-[10px] text-gray-400 font-semibold">{filterOptions.skills.length} Skill</span>
                </div>

                <h3 className="text-sm font-extrabold text-[#0C0C20] mb-1">
                  Kombinasi Kunci Juara Podium
                </h3>
                <p className="text-[11px] text-gray-500 mb-4 leading-relaxed">
                  Pilih keahlian di bawah untuk memfilter talenta spesifik secara instan:
                </p>
                
                {/* Daftar Tombol Skill Multi-Select */}
                <div className="flex flex-wrap gap-2">
                  {visibleSkills.map((skillName) => {
                    const isSelected = selectedSkills.includes(skillName);
                    return (
                      <button
                        key={skillName}
                        type="button"
                        onClick={() => toggleSkill(skillName)}
                        className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-3 py-1.5 rounded-full transition-all cursor-pointer ${
                          isSelected
                            ? "bg-[#FEDC8A] text-[#0C0C20] border-2 border-[#D89201] shadow-2xs"
                            : "bg-[#FEDC8A]/60 hover:bg-[#FEDC8A] text-[#0C0C20] border border-amber-200/80"
                        }`}
                      >
                        <span>{skillName}</span>
                        {isSelected && <Check className="w-3.5 h-3.5 text-[#0C0C20] font-extrabold ml-0.5" />}
                      </button>
                    );
                  })}
                  
                  {filterOptions.skills.length > SKILL_PREVIEW_COUNT && (
                    <button
                      type="button"
                      onClick={() => setShowAllSkills((v) => !v)}
                      className="bg-gray-100 hover:bg-gray-200 text-gray-700 text-[11px] font-semibold px-3 py-1.5 rounded-full transition-colors cursor-pointer"
                    >
                      {showAllSkills
                        ? "Tampilkan Lebih Sedikit"
                        : `+${filterOptions.skills.length - SKILL_PREVIEW_COUNT} Skill Lainnya...`}
                    </button>
                  )}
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
                <span>Buka Inbox Undangan ({pendingInbox ?? 0})</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </article>

          </div>
        </div>
      </main>

      <InviteModal
        open={Boolean(inviteTarget)}
        receiver={inviteTarget}
        defaultRole={inviteContext?.role}
        messageNote={inviteContext?.note}
        onClose={() => {
          setInviteTarget(null);
          setInviteContext(null);
        }}
        onSent={() =>
          setInvitedIds((prev) => ({ ...prev, [inviteTarget.id]: true }))
        }
      />

      <footer className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 text-xs text-gray-400 text-center sm:text-left border-t border-gray-200/50 mt-12">
        © 2026 SobatPodium. Platform Agregator Kompetisi Mahasiswa Indonesia
      </footer>
    </div>
  );
}
