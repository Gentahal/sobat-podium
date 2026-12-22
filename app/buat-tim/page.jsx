"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ChevronRight, CheckCircle2 } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import {
  DarkHeroSection,
  RecruitmentForm,
  SkillSelection,
  CandidateRecommendations,
  CurationMetricsSection,
} from "@/components/buat-tim";
import {
  competitionsApi,
  formatDate,
  formatRating,
  invitationsApi,
} from "@/lib/api";
import {
  buildFormationSlots,
  filterCandidatesBySkills,
  validateTeamName,
} from "@/lib/competition";
import { useAuth } from "@/lib/useAuth";

const ROLE_LABELS = {
  hacker: "Hacker / Developer",
  hustler: "Hustler / Business & Pitch",
};

const FALLBACK_AVATAR =
  "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=120&auto=format&fit=crop&q=80";

function mapRecommendation(user) {
  return {
    id: user.id,
    name: user.name,
    avatar: user.avatarUrl || FALLBACK_AVATAR,
    major: user.major || user.faculty || "-",
    role: (user.roleTitle || "Mahasiswa").split("/")[0].trim(),
    roleTitle: user.roleTitle,
    ratingText: `${formatRating(user.reputationScore)} ★ Reputasi`,
    metricText:
      typeof user.matchScore === "number"
        ? `Kecocokan ${user.matchScore}%`
        : "Open to Collaborate",
    metricType: (user.matchScore ?? 0) >= 50 ? "commitment" : "response",
  };
}

/** Ganti sapaan umum di template dengan nama kandidat & bersihkan tanda kutip */
function personalizeMessage(message, name) {
  return (message || "")
    .replace(/^"|"$/g, "")
    .replace(/Halo Rekan!?/, `Halo ${name}!`)
    .trim();
}

export default function BuatTimPage() {
  const { user, ready } = useAuth();
  const [toastMessage, setToastMessage] = useState(null);
  const [competitions, setCompetitions] = useState(null); // null = memuat
  const [rawCandidates, setRawCandidates] = useState([]);
  const [candidatesStatus, setCandidatesStatus] = useState("idle");
  const [formSpec, setFormSpec] = useState(null);
  const [forceValidate, setForceValidate] = useState(false);
  const [skillFilter, setSkillFilter] = useState(null); // { competitionId, skills }
  const [roleFilter, setRoleFilter] = useState(null); // { competitionId, role }
  const [outgoingInvitations, setOutgoingInvitations] = useState([]);

  const showToast = (message) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  // Opsi lomba aktif untuk ruang rekrutmen (GET /invitations/form-options)
  useEffect(() => {
    if (!ready) return;
    invitationsApi
      .getFormOptions()
      .then((res) => {
        const list = Array.isArray(res?.competitions) ? res.competitions : [];
        const requested = Number(
          new URLSearchParams(window.location.search).get("competitionId")
        );
        const initial = list.find((c) => c.id === requested) || list[0];
        setCompetitions(list);
        if (initial) {
          setFormSpec({
            teamName: `Tim ${user?.name?.split(" ")[0] || "Podium"}`,
            competition: String(initial.id),
            roles: { hacker: true, hustler: true },
            message: "",
          });
        }
      })
      .catch(() => setCompetitions([]));

    // Undangan keluar (accepted & pending) untuk mengisi status nyata slot formasi
    invitationsApi
      .getInbox()
      .then((res) =>
        setOutgoingInvitations(Array.isArray(res?.outgoing) ? res.outgoing : [])
      )
      .catch(() => setOutgoingInvitations([]));
  }, [ready, user?.name]);

  const selectedCompetitionId = formSpec ? Number(formSpec.competition) : null;
  const selectedCompetition = competitions?.find(
    (c) => c.id === selectedCompetitionId
  );

  const activeSkills = useMemo(() => {
    if (skillFilter?.competitionId === selectedCompetitionId) {
      return skillFilter.skills;
    }
    return selectedCompetition?.requiredSkills || [];
  }, [skillFilter, selectedCompetitionId, selectedCompetition]);

  const activeRole =
    roleFilter?.competitionId === selectedCompetitionId ? roleFilter.role : null;

  const competitionInvitations = useMemo(
    () =>
      outgoingInvitations.filter(
        (inv) =>
          inv.competition?.id === selectedCompetitionId &&
          (inv.status === "accepted" || inv.status === "pending")
      ),
    [outgoingInvitations, selectedCompetitionId]
  );

  // Rekomendasi kandidat berbasis skill lomba (GET /lomba/:id/recommendations)
  // ponytail: client-side filter over limit=50 pool; move skills query param to BE if open candidates exceed 50
  useEffect(() => {
    if (!selectedCompetitionId) return;
    let active = true;
    competitionsApi
      .getRecommendations(selectedCompetitionId, { openOnly: true, limit: 50 })
      .then((res) => {
        if (!active) return;
        setRawCandidates(res?.recommendations || []);
        setCandidatesStatus("loaded");
      })
      .catch(() => {
        if (active) setCandidatesStatus("error");
      });
    return () => {
      active = false;
    };
  }, [selectedCompetitionId]);

  const filteredCandidates = useMemo(
    () => filterCandidatesBySkills(rawCandidates, activeSkills, activeRole),
    [rawCandidates, activeSkills, activeRole]
  );

  const invitedCandidateIds = useMemo(
    () => new Set(competitionInvitations.map((inv) => inv.receiver?.id).filter(Boolean)),
    [competitionInvitations]
  );

  const candidates = useMemo(
    () =>
      filteredCandidates.slice(0, 4).map((u) => ({
        ...mapRecommendation(u),
        initialInvited: invitedCandidateIds.has(u.id),
      })),
    [filteredCandidates, invitedCandidateIds]
  );

  const ensureValidTeamName = () => {
    const err = validateTeamName(formSpec?.teamName);
    if (!err) return true;
    setForceValidate(true);
    const input = document.getElementById("team-name");
    input?.scrollIntoView({ behavior: "smooth", block: "center" });
    input?.focus();
    showToast(`⚠️ ${err}`);
    return false;
  };

  const handleSelectOpenSlot = (roleKey) => {
    const nextRole = roleKey && activeRole === roleKey ? null : roleKey || null;
    setRoleFilter({ competitionId: selectedCompetitionId, role: nextRole });
    document
      .querySelector('[aria-label="Rekomendasi Kandidat"]')
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handlePublish = () => {
    if (!ensureValidTeamName()) return;
    document
      .querySelector('[aria-label="Rekomendasi Kandidat"]')
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
    showToast(
      `🎯 Ruang rekrutmen "${formSpec?.teamName.trim()}" siap. Tim terbentuk otomatis saat kandidat menerima undanganmu.`
    );
  };

  const handleInviteCandidate = async (name, candidateId) => {
    if (!selectedCompetitionId) {
      showToast("Pilih lomba tujuan terlebih dahulu.");
      return false;
    }
    if (!ensureValidTeamName()) return false;
    const candidate = candidates.find((c) => c.id === candidateId);
    const openRole = activeRole
      ? [activeRole]
      : Object.entries(formSpec?.roles || {}).find(
          ([key, on]) => on && candidate?.role?.toLowerCase().includes(key)
        );
    const role = openRole
      ? ROLE_LABELS[openRole[0]]
      : candidate?.roleTitle || "Anggota Tim";

    // Sama dengan pratinjau default di RecruitmentForm bila pesan belum dikustomisasi
    const defaultMessage = `Halo Rekan! Berdasarkan portfolio dan riwayat kompetisimu di SobatPodium, saya mengundangmu untuk bergabung dalam ${formSpec?.teamName} pada cabang ${selectedCompetition?.title} (${selectedCompetition?.category}). Jadwal sprint mingguan fleksibel dan target podium juara 1 nasional. Mari berkolaborasi!`;
    const message = personalizeMessage(formSpec?.message || defaultMessage, name);

    try {
      const res = await invitationsApi.sendInvitation({
        receiverId: candidateId,
        competitionId: selectedCompetitionId,
        role,
        message,
      });
      const rawCandidate = rawCandidates.find((c) => c.id === candidateId);
      setOutgoingInvitations((prev) => [
        {
          id: res?.invitation?.id ?? Date.now(),
          status: "pending",
          role,
          competition: { id: selectedCompetitionId },
          receiver: {
            id: candidateId,
            name,
            faculty: rawCandidate?.faculty || candidate?.major,
            roleTitle: rawCandidate?.roleTitle || candidate?.roleTitle,
            avatarUrl: rawCandidate?.avatarUrl || candidate?.avatar,
          },
        },
        ...prev,
      ]);
      showToast(`📩 Undangan kolaborasi formal berhasil dikirimkan ke ${name}!`);
      return true;
    } catch (err) {
      showToast(`⚠️ ${err?.message || "Gagal mengirim undangan."}`);
      return false;
    }
  };

  const leader = useMemo(
    () =>
      user
        ? {
            name: user.name,
            major: user.major || user.faculty,
            role: (user.roleTitle || "Ketua").split("/")[0].trim(),
            avatar: user.avatarUrl,
          }
        : undefined,
    [user]
  );

  const formationSlots = useMemo(
    () =>
      buildFormationSlots({
        leader,
        teamSizeMax: selectedCompetition?.teamSizeMax,
        roles: formSpec?.roles,
        invitations: competitionInvitations,
      }),
    [leader, selectedCompetition?.teamSizeMax, formSpec?.roles, competitionInvitations]
  );

  const activeRoleLabel = activeRole ? ROLE_LABELS[activeRole] || activeRole : null;

  const competitionOptions = (competitions || []).map((c) => ({
    value: String(c.id),
    label: `${c.title} (${c.category})`,
  }));

  return (
    <div className="min-h-screen bg-[#F9FAFB] text-[#0C0C20] flex flex-col font-sans">
      {/* 1. Navigation Bar */}
      <Navbar active="buat-tim" />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1 text-[#D89201] text-xs sm:text-sm font-bold uppercase tracking-wider mb-6"
        >
          <Link
            href="/buat-tim"
            className="hover:underline flex items-center gap-1"
          >
            BUAT TIM
            <ChevronRight className="w-4 h-4 text-[#D89201] stroke-[2.5]" />
          </Link>
        </nav>

        {competitions !== null && competitions.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-3xl border border-gray-200 shadow-sm">
            <span className="text-4xl mb-4 block">📭</span>
            <h1 className="text-lg font-bold mb-2">Belum Ada Lomba Aktif</h1>
            <p className="text-sm text-gray-500 mb-6">
              Tim hanya bisa dibentuk untuk lomba yang belum lewat deadline.
            </p>
            <Link
              href="/competition"
              className="bg-[#D89201] hover:bg-[#FEC008] text-[#0C0C20] font-bold py-2.5 px-6 rounded-full text-sm transition-colors"
            >
              Lihat Daftar Lomba
            </Link>
          </div>
        ) : !formSpec ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-pulse">
            <div className="lg:col-span-7 h-96 rounded-3xl bg-gray-200" />
            <div className="lg:col-span-5 h-96 rounded-3xl bg-gray-200" />
          </div>
        ) : (
          /* 2-Column Responsive Layout */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Column (Hero + Recruitment Specification) */}
            <div className="lg:col-span-7 flex flex-col gap-6 w-full">
              {/* Dark Hero Formation Card */}
              <DarkHeroSection
                onPublish={handlePublish}
                leader={leader}
                slots={formationSlots}
                activeRoleFilter={activeRole}
                onSelectOpenSlot={handleSelectOpenSlot}
                publishLabel="Cari Anggota"
                badgeText={
                  selectedCompetition
                    ? `${selectedCompetition.title} - Deadline ${formatDate(
                        selectedCompetition.deadline,
                        { day: "numeric", month: "short" }
                      )}`
                    : "Pilih Lomba"
                }
                teamSizeLabel={
                  selectedCompetition
                    ? `Target ${selectedCompetition.teamSizeMin}–${selectedCompetition.teamSizeMax} Orang`
                    : "Target 3 Orang"
                }
              />

              {/* Recruitment Specification Form */}
              <RecruitmentForm
                teamName={formSpec.teamName}
                competition={formSpec.competition}
                competitionOptions={competitionOptions}
                forceValidate={forceValidate}
                onFormChange={setFormSpec}
              />
            </div>

            {/* Right Column (Skills + Matching Candidates + Metrics) */}
            <div className="lg:col-span-5 flex flex-col gap-6 w-full">
              {/* Required Skill Tags Cloud */}
              <SkillSelection
                key={`skills-${selectedCompetitionId}`}
                initialSkills={selectedCompetition?.requiredSkills || []}
                availableSkills={selectedCompetition?.requiredSkills || []}
                selectedSkills={activeSkills}
                matchedCount={
                  candidatesStatus === "loaded"
                    ? filteredCandidates.length
                    : undefined
                }
                onSkillsChange={(skills) =>
                  setSkillFilter({
                    competitionId: selectedCompetitionId,
                    skills,
                  })
                }
              />

              {/* Candidate Matching Recommendations */}
              {candidatesStatus === "loaded" && candidates.length === 0 ? (
                <section
                  aria-label="Rekomendasi Kandidat"
                  className="bg-white rounded-3xl border border-gray-200/90 shadow-sm p-5 sm:p-6 space-y-3 text-xs text-gray-500"
                >
                  <p>
                    {(activeSkills.length > 0 || activeRole) && rawCandidates.length > 0
                      ? `Belum ada kandidat Open to Collaborate yang cocok${
                          activeRoleLabel ? ` untuk peran ${activeRoleLabel}` : ""
                        }${
                          activeSkills.length > 0 && !activeRole
                            ? ` dengan skill terpilih (${activeSkills.join(", ")})`
                            : ""
                        }.`
                      : "Belum ada kandidat Open to Collaborate yang cocok untuk lomba ini."}
                  </p>
                  <div className="flex flex-wrap items-center gap-3">
                    {(activeSkills.length > 0 || activeRole) && rawCandidates.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setRoleFilter({
                            competitionId: selectedCompetitionId,
                            role: null,
                          });
                          setSkillFilter({
                            competitionId: selectedCompetitionId,
                            skills: [],
                          });
                        }}
                        className="px-3.5 py-1.5 rounded-full bg-[#FEDC8A] hover:bg-[#FEC008] text-[#0C0C20] font-bold transition-colors cursor-pointer"
                      >
                        Tampilkan Semua Kandidat ({rawCandidates.length})
                      </button>
                    )}
                    <Link
                      href="/matchmaking"
                      className="font-bold text-[#0C0C20] hover:text-[#D89201]"
                    >
                      Cari manual di Matchmaking ↗
                    </Link>
                  </div>
                </section>
              ) : (
                <CandidateRecommendations
                  key={`candidates-${selectedCompetitionId}`}
                  candidates={candidates}
                  totalMatched={filteredCandidates.length}
                  activeRoleLabel={activeRoleLabel}
                  onClearRoleFilter={() =>
                    setRoleFilter({
                      competitionId: selectedCompetitionId,
                      role: null,
                    })
                  }
                  onInviteCandidate={handleInviteCandidate}
                />
              )}

              {/* Matrix & Curation Statistics Grid */}
              <CurationMetricsSection />
            </div>
          </div>
        )}
      </main>

      {/* Floating Feedback Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#0C0C20] text-white px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-2.5 text-xs sm:text-sm border border-amber-400/40 animate-in fade-in slide-in-from-bottom-5 duration-200">
          <CheckCircle2 className="w-4 h-4 text-[#D89201] shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Footer Copyright */}
      <footer className="w-full border-t border-gray-200/80 mt-12 py-8 text-center text-xs text-gray-500">
        <p>
          © 2026 SobatPodium. Platform Agregator Kompetisi Mahasiswa Indonesia
        </p>
      </footer>
    </div>
  );
}
