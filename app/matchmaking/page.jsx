"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import InviteModal from "@/components/modals/InviteModal";
import AiTeammateMatcher from "@/components/matchmaking/AiTeammateMatcher";
import BannerMatchmaking from "@/components/matchmaking/BannerMatchmaking";
import DaftarMahasiswa from "@/components/matchmaking/DaftarMahasiswa";
import DirektoriHeader from "@/components/matchmaking/DirektoriHeader";
import FilterBar from "@/components/matchmaking/FilterBar";
import InboxCard from "@/components/matchmaking/InboxCard";
import MetrikCard from "@/components/matchmaking/MetrikCard";
import Pagination from "@/components/matchmaking/Pagination";
import SkillFilterCard from "@/components/matchmaking/SkillFilterCard";
import {
  ALL_FACULTY,
  ALL_ROLES,
  SORT_OPTIONS,
} from "@/components/matchmaking/konstanta";
import { invitationsApi, matchmakingApi, unwrapList } from "@/lib/api";
import { useAuth } from "@/lib/useAuth";
import { useDebounce } from "@/lib/useDebounce";

const PAGE_SIZE = 10;

export default function MatchmakingPage() {
  const { ready } = useAuth();

  const [searchInput, setSearchInput] = useState("");
  // Pencarian dikirim 400 ms setelah pengguna berhenti mengetik
  const searchQuery = useDebounce(searchInput.trim(), 400);
  const [selectedFaculty, setSelectedFaculty] = useState(ALL_FACULTY);
  const [activeSort, setActiveSort] = useState(SORT_OPTIONS[0]);
  const [selectedSkills, setSelectedSkills] = useState([]);
  const [selectedRoles, setSelectedRoles] = useState([ALL_ROLES]);
  const [openOnly, setOpenOnly] = useState(false);
  const [page, setPage] = useState(1);

  const [filterOptions, setFilterOptions] = useState({
    faculties: [],
    skills: [],
    roleGroups: [],
    roles: [],
  });
  const [students, setStudents] = useState([]);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  // Ditambah 1 setiap kali data perlu dimuat ulang
  const [muatUlang, setMuatUlang] = useState(0);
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

  const activeRoles = selectedRoles.filter((r) => r !== ALL_ROLES);

  // API menerima satu nilai role & skill; kombinasi >1 disaring di sisi klien
  const role = activeRoles.length === 1 ? activeRoles[0] : undefined;
  const skill = selectedSkills.length === 1 ? selectedSkills[0] : undefined;
  const faculty = selectedFaculty !== ALL_FACULTY ? selectedFaculty : undefined;

  useEffect(() => {
    if (!ready) return;
    let active = true;

    async function ambilMahasiswa() {
      setLoading(true);
      setErrorMessage("");
      try {
        const res = await matchmakingApi.getCandidates({
          page,
          limit: PAGE_SIZE,
          search: searchQuery || undefined,
          faculty,
          role,
          skill,
          openOnly: openOnly ? true : undefined,
        });
        if (!active) return;
        const { data, meta: listMeta } = unwrapList(res);
        setStudents(data);
        setMeta(listMeta);
      } catch (err) {
        if (!active) return;
        setErrorMessage(err?.message || "Gagal memuat direktori mahasiswa.");
      } finally {
        if (active) setLoading(false);
      }
    }

    ambilMahasiswa();
    return () => {
      active = false;
    };
  }, [ready, page, searchQuery, faculty, role, skill, openOnly, muatUlang]);

  const status = loading ? "loading" : errorMessage ? "error" : "loaded";

  const resetToFirstPage = () => setPage(1);

  const handleSearchChange = (value) => {
    resetToFirstPage();
    setSearchInput(value);
  };

  const handleFacultyChange = (value) => {
    resetToFirstPage();
    setSelectedFaculty(value);
  };

  const handleToggleOpenOnly = () => {
    resetToFirstPage();
    setOpenOnly((v) => !v);
  };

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

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-dark flex flex-col justify-between selection:bg-navajo">
      <Navbar active="matchmaking" />

      <main className="w-full max-w-7xl mx-auto px-4 md:px-8 lg:px-12 py-4">

        {/* button Matchmaking */}
        <div className="mb-6">
          <div className="flex items-center gap-1 text-xs font-bold text-goldenrod tracking-wider uppercase mb-1">
            <Link href="/matchmaking" className="hover:underline">MATCHMAKING</Link>
            <span className="text-goldenrod">&gt;</span>
          </div>

          <FilterBar
            searchInput={searchInput}
            onSearchChange={handleSearchChange}
            faculties={filterOptions.faculties}
            selectedFaculty={selectedFaculty}
            onFacultyChange={handleFacultyChange}
            selectedRoles={selectedRoles}
            onRoleClick={handleRoleClick}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 space-y-6">
            <BannerMatchmaking openTotal={openTotal} />

            {/* AI Teammate Matcher (US-05.1) */}
            <AiTeammateMatcher invitedIds={invitedIds} onInvite={openInvite} />

            <DirektoriHeader
              selectedFaculty={selectedFaculty}
              selectedRoles={selectedRoles}
              searchQuery={searchQuery}
              activeSort={activeSort}
              onSortChange={setActiveSort}
              totalText={status === "loaded" ? meta.total : "…"}
              openOnly={openOnly}
              onToggleOpenOnly={handleToggleOpenOnly}
            />

            <DaftarMahasiswa
              status={status}
              errorMessage={errorMessage}
              students={sortedStudents}
              searchQuery={searchQuery}
              invitedIds={invitedIds}
              onRetry={() => setMuatUlang((n) => n + 1)}
              onReset={resetFilters}
              onInvite={openInvite}
            />

            <Pagination
              page={page}
              totalPages={meta.totalPages || 1}
              shownCount={sortedStudents.length}
              total={meta.total}
              onPageChange={setPage}
            />
          </div>

          <div className="lg:col-span-4 space-y-6">
            <SkillFilterCard
              skills={filterOptions.skills}
              selectedSkills={selectedSkills}
              onToggleSkill={toggleSkill}
            />

            <MetrikCard
              openTotal={openTotal}
              facultyCount={filterOptions.faculties.length}
              skillCount={filterOptions.skills.length}
              total={meta.total}
            />

            <InboxCard pendingInbox={pendingInbox} />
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
