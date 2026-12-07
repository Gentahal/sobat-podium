"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import InviteModal from "@/components/modals/InviteModal";
import ReviewModal from "@/components/modals/ReviewModal";
import {
  Bookmark,
  Mail,
  Trophy,
  ShieldCheck,
  Flame,
  ArrowUpRight,
  ArrowRight,
  UserPlus,
  Hourglass,
  Check,
  X,
} from "lucide-react";
import {
  dashboardApi,
  formatRating,
  getCountdownLabel,
  invitationsApi,
  matchmakingApi,
  profilApi,
  reviewsApi,
  unwrapList,
} from "@/lib/api";
import { useAuth } from "@/lib/useAuth";

const FALLBACK_AVATAR =
  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80";

// ctaPath dari BE memakai rute PRD (/lomba), di FE halaman lomba ada di /competition
function mapCtaPath(path) {
  if (!path) return "/competition";
  return path.replace(/^\/lomba/, "/competition");
}

export default function DashboardPage() {
  const { ready } = useAuth();

  const [overview, setOverview] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [skills, setSkills] = useState([]);
  const [major, setMajor] = useState("");
  const [recommendedPeer, setRecommendedPeer] = useState(null);
  const [teammates, setTeammates] = useState([]);
  const [availabilityError, setAvailabilityError] = useState("");
  const [inviteActionMsg, setInviteActionMsg] = useState("");
  const [invitationResult, setInvitationResult] = useState(null);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [isInviteSent, setIsInviteSent] = useState(false);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);

  const loadOverview = useCallback(() => {
    return dashboardApi
      .getOverview()
      .then((data) => {
        setOverview(data);
        setLoadError("");
      })
      .catch((err) => setLoadError(err?.message || "Gagal memuat dashboard."));
  }, []);

  const loadTeammates = useCallback(() => {
    return reviewsApi
      .getTeammates()
      .then((list) => setTeammates(Array.isArray(list) ? list : []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!ready) return;

    loadOverview();
    loadTeammates();

    profilApi
      .getMyProfile()
      .then((profile) => {
        setSkills(Array.isArray(profile?.skills) ? profile.skills : []);
        setMajor(profile?.major || "");
      })
      .catch(() => {});

    matchmakingApi
      .getCandidates({ openOnly: true, limit: 1 })
      .then((res) => setRecommendedPeer(unwrapList(res).data[0] || null))
      .catch(() => {});
  }, [ready, loadOverview, loadTeammates]);

  const user = overview?.user;
  const metrics = overview?.metrics || {
    savedCompetitionsCount: 0,
    pendingInvitationsCount: 0,
    reputationScore: 0,
    reviewsCount: 0,
    completedCompetitionsCount: 0,
    activeTeamsCount: 0,
    pendingReviewsCount: 0,
  };
  const openToCollaborate = Boolean(user?.openToCollaborate);
  const availabilityLocked = Boolean(user?.availabilityLocked);
  const userName = user?.name || "";
  const facultyHeader = user
    ? `${user.faculty}${major ? ` • ${major}` : user.roleTitle ? ` • ${user.roleTitle}` : ""}`.toUpperCase()
    : "";
  const activeInvite = overview?.recentInvitations?.[0] || null;
  const urgentComp =
    overview?.urgentCompetitions?.[0] ||
    overview?.savedCompetitions?.find((c) => !c.isExpired) ||
    null;
  const emptyState = overview?.emptyState;

  const handleToggleAvailability = async () => {
    if (!user) return;
    if (availabilityLocked) {
      setAvailabilityError(
        "Status terkunci selama kamu tergabung di tim lomba yang masih aktif (FR-4)."
      );
      return;
    }
    setAvailabilityError("");
    const nextValue = !openToCollaborate;
    setOverview((prev) =>
      prev ? { ...prev, user: { ...prev.user, openToCollaborate: nextValue } } : prev
    );
    try {
      await profilApi.toggleAvailability(nextValue);
    } catch (err) {
      setAvailabilityError(err?.message || "Gagal mengubah status.");
      setOverview((prev) =>
        prev ? { ...prev, user: { ...prev.user, openToCollaborate: !nextValue } } : prev
      );
    }
  };

  const handleRespondInvite = async (status) => {
    if (!activeInvite) return;
    setInviteActionMsg("");
    try {
      await invitationsApi.respondInvitation(activeInvite.id, status);
      setInvitationResult({ status, invite: activeInvite });
      await loadOverview();
    } catch (err) {
      setInviteActionMsg(err?.message || "Gagal merespon undangan.");
    }
  };

  const handleAddSkill = async () => {
    const newSkill = prompt("Masukkan keahlian baru:");
    const clean = newSkill?.trim();
    if (!clean || skills.includes(clean)) return;
    const updated = [...skills, clean];
    setSkills(updated);
    try {
      const res = await profilApi.updateSkills(updated);
      if (Array.isArray(res?.skills)) setSkills(res.skills);
    } catch (err) {
      setSkills(skills);
      alert(err?.message || "Gagal menambah skill.");
    }
  };

  const firstName = userName.split(" ")[0] || "";

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#0C0C20] flex flex-col justify-between">
      <Navbar
        active="dashboard"
        inboxCount={metrics.pendingInvitationsCount}
      />

      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 flex-1">
        <div className="mb-6">
          <div className="flex items-center gap-1 text-xs font-bold text-[#D89201] tracking-wider uppercase mb-1">
            <span>DASHBOARD</span>
            <span className="text-[#D89201]">&gt;</span>
          </div>

          <div className="text-[11px] font-bold text-gray-400 tracking-wider uppercase mb-1">
            {facultyHeader}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0C0C20] tracking-tight">
              Ruang Kolaborasi {userName}
            </h1>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleToggleAvailability}
                title={
                  availabilityLocked
                    ? "Terkunci: kamu sedang tergabung di tim lomba aktif"
                    : "Ubah status Open to Collaborate"
                }
                aria-disabled={availabilityLocked}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-semibold transition-all ${
                  availabilityLocked ? "opacity-60 cursor-not-allowed " : "cursor-pointer "
                }${
                  openToCollaborate
                    ? "bg-[#E6F9F0] border-[#A7F3D0] text-[#10B981]"
                    : "bg-gray-100 border-gray-200 text-gray-500"
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    openToCollaborate ? "bg-[#10B981] animate-pulse" : "bg-gray-400"
                  }`}
                />
                <span>{openToCollaborate ? "Open to Collaborate" : "Not Available"}</span>
                {availabilityLocked && <span aria-hidden="true">🔒</span>}
              </button>

              <span className="text-gray-300">|</span>
              <span className="text-xs text-gray-500 font-medium">
                {metrics.activeTeamsCount} Tim Aktif
              </span>
            </div>
          </div>
          {availabilityError && (
            <p className="text-xs font-semibold text-[#DC2626] mt-2">{availabilityError}</p>
          )}
          {loadError && (
            <div className="mt-3 p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-xs flex items-center justify-between gap-2">
              <span>⚠️ {loadError}</span>
              <button
                type="button"
                onClick={loadOverview}
                className="font-bold underline cursor-pointer"
              >
                Coba Lagi
              </button>
            </div>
          )}
        </div>

        {/* FR-2 Empty State: user baru tanpa lomba tersimpan, undangan, maupun tim */}
        {emptyState?.isEmpty && (
          <section className="bg-white rounded-[24px] p-6 sm:p-8 border border-gray-100 shadow-sm mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <span className="text-4xl" aria-hidden="true">🏆</span>
              <div>
                <h2 className="text-sm sm:text-base font-extrabold text-[#0C0C20]">
                  Ruang kolaborasimu masih kosong
                </h2>
                <p className="text-xs text-gray-500 mt-1 leading-relaxed max-w-lg">
                  {emptyState.message ||
                    "Simpan lomba incaranmu atau temukan rekan tim lintas fakultas untuk mulai berkolaborasi."}
                </p>
              </div>
            </div>
            <Link
              href={mapCtaPath(emptyState.ctaPath)}
              className="inline-flex items-center justify-center gap-2 bg-[#D89201] hover:bg-[#FEC008] text-[#0C0C20] font-bold text-xs sm:text-sm px-5 py-2.5 rounded-full transition-all shadow-sm shrink-0"
            >
              <span>{emptyState.ctaText || "Eksplor Lomba Sekarang"}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </section>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 space-y-6">
            <section className="bg-[#0C0C20] rounded-[28px] p-6 sm:p-8 text-white relative overflow-clip shadow-sm">
              <div className="absolute -top-20 -right-20 w-80 h-80 bg-[#D89201]/10 rounded-full blur-3xl pointer-events-none" />

              <div className="relative z-10">
                <div className="flex items-center justify-between gap-3">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/10 text-[#FEDC8A] text-[11px] font-semibold tracking-wide">
                    <span>🚀</span> STATUS KOLABORASI MAHASISWA
                  </div>

                  <Link
                    href="/competition"
                    className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors shrink-0"
                    title="Jelajahi Lomba"
                  >
                    <ArrowUpRight className="w-4 h-4" />
                  </Link>
                </div>

                <h2 className="text-2xl sm:text-3xl md:text-[32px] font-extrabold tracking-tight text-white mt-5 mb-3 leading-snug">
                  SIAP NAIK PODIUM MINGGU INI, {firstName.toUpperCase()}?{" "}
                  <span className="inline-block transition-transform hover:translate-x-1">→</span>
                </h2>

                <p className="text-gray-300 text-xs sm:text-sm leading-relaxed max-w-xl mb-7">
                  Pertahankan reputasi tim tanpa free-rider. Kolaborasi aktif dengan mahasiswa lintas
                  fakultas untuk kompetisi nasional.
                </p>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
                  <div className="flex items-center gap-3">
                    <div className="flex -space-x-2 overflow-hidden">
                      <div className="inline-block h-8 w-8 rounded-full ring-2 ring-[#0C0C20] overflow-hidden bg-amber-200">
                        <img
                          src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80"
                          alt="Mahasiswi"
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="inline-block h-8 w-8 rounded-full ring-2 ring-[#0C0C20] overflow-hidden bg-blue-200">
                        <img
                          src="https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=100&auto=format&fit=crop&q=80"
                          alt="Mahasiswa"
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="inline-block h-8 w-8 rounded-full ring-2 ring-[#0C0C20] overflow-hidden bg-rose-200">
                        <img
                          src="https://images.unsplash.com/photo-1517841905240-472988babdf9?w=100&auto=format&fit=crop&q=80"
                          alt="Mahasiswi"
                          className="h-full w-full object-cover"
                        />
                      </div>
                    </div>

                    <div>
                      <span className="bg-[#FEDC8A] text-[#0C0C20] text-[11px] font-bold px-2.5 py-0.5 rounded-full inline-block">
                        {metrics.completedCompetitionsCount} Lomba Selesai
                      </span>
                      <div className="text-[11px] text-gray-400 mt-0.5">
                        Menyimpan {metrics.savedCompetitionsCount} kompetisi
                      </div>
                    </div>
                  </div>

                  <Link
                    href="/competition"
                    className="inline-flex items-center justify-center gap-2 bg-[#D89201] hover:bg-[#FEC008] text-[#0C0C20] font-bold text-xs sm:text-sm px-5 py-2.5 rounded-full transition-all shadow-sm hover:shadow shrink-0"
                  >
                    <span>Jelajahi Lomba Aktif</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </section>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <article className="bg-white rounded-[24px] p-5 sm:p-6 border border-gray-100 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-block bg-[#0C0C20] text-white text-[11px] font-semibold px-3 py-1 rounded-full">
                      Profil &amp; Skill
                    </span>
                    <span
                      className={`text-xs font-semibold flex items-center gap-1.5 ${
                        openToCollaborate ? "text-[#10B981]" : "text-gray-400"
                      }`}
                    >
                      <span
                        className={`w-2 h-2 rounded-full ${
                          openToCollaborate ? "bg-[#10B981]" : "bg-gray-400"
                        }`}
                      />
                      {openToCollaborate ? "Open to Collab" : "Not Available"}
                    </span>
                  </div>

                  <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mt-4 mb-2.5">
                    KEAHLIAN UTAMA SAYA
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {skills.length === 0 && (
                      <span className="text-xs text-gray-400">Belum ada skill.</span>
                    )}
                    {skills.map((skill) => (
                      <span
                        key={skill}
                        className="bg-[#FEDC8A] text-[#0C0C20] text-xs font-semibold px-3 py-1 rounded-full"
                      >
                        {skill}
                      </span>
                    ))}
                    <button
                      type="button"
                      onClick={handleAddSkill}
                      className="bg-white border border-gray-200 text-gray-600 hover:border-gray-400 text-xs font-medium px-3 py-1 rounded-full transition-colors cursor-pointer"
                    >
                      + Tambah Skill
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-4 border-t border-gray-100 mt-5">
                  <span className="text-xs text-gray-700 font-medium flex items-center gap-1.5">
                    <span>⚡</span> {user?.roleTitle || "Lengkapi peran utama kamu"}
                  </span>
                  <Link
                    href="/profil/edit"
                    className="text-xs text-gray-400 hover:text-[#0C0C20] font-medium transition-colors cursor-pointer flex items-center gap-0.5"
                  >
                    Edit ↗
                  </Link>
                </div>
              </article>

              <article className="bg-white rounded-[24px] p-5 sm:p-6 border border-gray-100 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center">
                      <span className="bg-gray-100 text-[#0C0C20] text-xs font-bold px-3 py-1 rounded-full">
                        Inbox Tim
                      </span>
                      <span className="bg-rose-50 text-rose-500 border border-rose-100 text-[10px] font-bold px-2 py-0.5 rounded-full ml-1.5">
                        {metrics.pendingInvitationsCount} Baru
                      </span>
                    </div>

                    <Link
                      href="/inbox"
                      className="text-gray-400 hover:text-[#0C0C20] w-6 h-6 flex items-center justify-center transition-colors"
                      title="Lihat semua inbox"
                    >
                      <ArrowUpRight className="w-4 h-4" />
                    </Link>
                  </div>

                  {activeInvite ? (
                    <div className="mt-3.5">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-full overflow-hidden bg-gray-200 shrink-0">
                          <img
                            src={activeInvite.sender?.avatarUrl || FALLBACK_AVATAR}
                            alt={activeInvite.sender?.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div>
                          <div className="text-xs font-bold text-[#0C0C20]">
                            {activeInvite.sender?.name}
                          </div>
                          <div className="text-[10px] text-gray-400">
                            {activeInvite.sender?.faculty}
                          </div>
                        </div>
                      </div>

                      <p className="text-xs text-gray-600 mt-2.5 leading-relaxed">
                        Mengajak bergabung ke{" "}
                        <span className="font-bold text-[#0C0C20]">
                          {activeInvite.competition?.title}
                        </span>{" "}
                        sebagai{" "}
                        <span className="font-bold text-[#0C0C20]">
                          {activeInvite.role}
                        </span>
                        .
                      </p>
                    </div>
                  ) : invitationResult?.status === "accepted" ? (
                    <div className="mt-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs">
                      <div className="font-bold flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" /> Undangan Diterima!
                      </div>
                      <div className="text-[11px] text-emerald-700 mt-0.5">
                        Anda telah bergabung ke tim {invitationResult.invite.sender?.name} (
                        {invitationResult.invite.competition?.title}). Status Open to Collaborate otomatis dinonaktifkan.
                      </div>
                    </div>
                  ) : invitationResult?.status === "rejected" ? (
                    <div className="mt-4 p-3 rounded-xl bg-gray-50 border border-gray-200 text-gray-600 text-xs">
                      <div className="font-bold flex items-center gap-1">
                        <X className="w-3.5 h-3.5" /> Undangan Ditolak
                      </div>
                      <div className="text-[11px] text-gray-500 mt-0.5">
                        Undangan dari {invitationResult.invite.sender?.name} telah diarsipkan.
                      </div>
                    </div>
                  ) : (
                    <div className="mt-4 p-3 rounded-xl bg-gray-50 border border-gray-200 text-gray-600 text-xs">
                      <div className="font-bold">Belum ada undangan baru</div>
                      <div className="text-[11px] text-gray-500 mt-0.5">
                        Aktifkan Open to Collaborate agar ketua tim lain bisa mengundangmu.
                      </div>
                    </div>
                  )}
                  {inviteActionMsg && (
                    <p className="text-[11px] font-semibold text-[#DC2626] mt-2">{inviteActionMsg}</p>
                  )}
                </div>

                {activeInvite && (
                  <div className="flex items-center gap-2.5 pt-3 mt-4">
                    <button
                      type="button"
                      onClick={() => handleRespondInvite("accepted")}
                      className="bg-[#D89201] hover:bg-[#FEC008] text-[#0C0C20] font-bold text-xs py-2 px-5 rounded-full flex-1 text-center transition-colors cursor-pointer"
                    >
                      Terima
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRespondInvite("rejected")}
                      className="bg-gray-100 hover:bg-gray-200 text-gray-600 font-medium text-xs py-2 px-5 rounded-full flex-1 text-center transition-colors cursor-pointer"
                    >
                      Tolak
                    </button>
                  </div>
                )}
              </article>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <article className="bg-white rounded-[24px] p-5 sm:p-6 border border-gray-100 shadow-sm flex flex-col justify-between">
                {urgentComp ? (
                  <>
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1 bg-orange-50 text-orange-600 border border-orange-100 text-[10px] font-bold px-2.5 py-1 rounded-full">
                          <Flame className="w-3 h-3 text-orange-500 fill-orange-500" />
                          {urgentComp.isUrgent ? "Urgensi Tinggi" : "Lomba Tersimpan"}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-1 rounded-full border ${
                            urgentComp.isUrgent
                              ? "bg-[#FEE2E2] text-[#DC2626] border-red-200 animate-pulse"
                              : "bg-amber-50 text-amber-700 border-amber-200"
                          }`}
                        >
                          <Hourglass className="w-3 h-3" />
                          {getCountdownLabel(urgentComp)}!
                        </span>
                      </div>

                      <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mt-3.5 mb-1 line-clamp-1">
                        {urgentComp.organizer}
                      </div>

                      <h3 className="text-sm font-bold text-[#0C0C20] leading-snug">
                        {urgentComp.title}
                      </h3>

                      <div className="text-xs text-gray-500 mt-2 flex items-center">
                        <span>Formasi Tim:</span>
                        <span className="bg-rose-50 text-rose-600 border border-rose-100 px-2 py-0.5 rounded-full text-[10px] font-semibold ml-1.5">
                          {urgentComp.teamSizeMin}–{urgentComp.teamSizeMax} Orang
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-3 border-t border-gray-100 mt-4">
                      <span className="text-[11px] text-gray-400">Tingkat {urgentComp.level}</span>
                      <Link
                        href={`/competition/${urgentComp.id}`}
                        className="text-xs font-bold text-[#0C0C20] hover:text-[#D89201] flex items-center gap-1 transition-colors"
                      >
                        <span>Buka Detail Lomba</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </>
                ) : (
                  <div className="flex flex-col justify-between h-full gap-4">
                    <div>
                      <span className="inline-flex items-center gap-1 bg-orange-50 text-orange-600 border border-orange-100 text-[10px] font-bold px-2.5 py-1 rounded-full">
                        <Flame className="w-3 h-3 text-orange-500 fill-orange-500" />
                        Deadline Terdekat
                      </span>
                      <p className="text-xs text-gray-500 mt-3 leading-relaxed">
                        Tidak ada lomba mendesak (&lt; 3 hari) maupun lomba tersimpan yang masih aktif.
                      </p>
                    </div>
                    <Link
                      href="/competition"
                      className="text-xs font-bold text-[#0C0C20] hover:text-[#D89201] flex items-center gap-1 transition-colors"
                    >
                      <span>Cari Lomba Aktif</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                )}
              </article>

              <article className="bg-white rounded-[24px] p-5 sm:p-6 border border-gray-100 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="bg-gray-100 text-[#0C0C20] text-[10px] font-semibold px-2.5 py-1 rounded-full flex items-center gap-1">
                      <span>⚡</span> Rekomendasi Rekan
                    </span>
                    <span className="text-[#10B981] text-[10px] font-semibold flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
                      Open
                    </span>
                  </div>

                  {recommendedPeer ? (
                    <>
                      <Link
                        href={`/profil/${recommendedPeer.id}`}
                        className="flex items-center gap-2.5 mt-3"
                      >
                        <div className="w-9 h-9 rounded-full overflow-hidden bg-gray-200 shrink-0">
                          <img
                            src={recommendedPeer.avatarUrl || FALLBACK_AVATAR}
                            alt={recommendedPeer.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div>
                          <div className="text-xs font-bold text-[#0C0C20]">
                            {recommendedPeer.name}
                          </div>
                          <div className="text-[10px] text-gray-400">
                            {recommendedPeer.faculty}
                            {recommendedPeer.major ? ` • ${recommendedPeer.major}` : ""}
                          </div>
                          <div className="text-[10px] text-gray-600 font-medium flex items-center gap-1 mt-0.5">
                            <span className="text-amber-500">
                              ★ = {formatRating(recommendedPeer.reputationScore)}
                            </span>
                            <span className="text-gray-400">
                              ({recommendedPeer.roleTitle || "Mahasiswa"})
                            </span>
                          </div>
                        </div>
                      </Link>

                      <div className="flex flex-wrap gap-1.5 mt-3">
                        {(recommendedPeer.skills || []).slice(0, 3).map((skill) => (
                          <span
                            key={skill}
                            className="bg-[#FEDC8A] text-[#0C0C20] text-[10px] font-bold px-2.5 py-0.5 rounded-full"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </>
                  ) : (
                    <p className="text-xs text-gray-500 mt-3 leading-relaxed">
                      Belum ada mahasiswa Open to Collaborate yang bisa direkomendasikan.
                    </p>
                  )}
                </div>

                {recommendedPeer && (
                  <div className="mt-3.5">
                    <button
                      type="button"
                      onClick={() => !isInviteSent && setIsInviteModalOpen(true)}
                      className={`w-full font-bold text-xs py-2.5 rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                        isInviteSent
                          ? "bg-gray-100 text-gray-500 cursor-default"
                          : "bg-[#0C0C20] hover:bg-gray-800 text-white"
                      }`}
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      <span>{isInviteSent ? "Undangan Terkirim ✓" : "Undang ke Tim"}</span>
                    </button>
                  </div>
                )}
              </article>
            </div>
          </div>

          <div className="lg:col-span-4 space-y-6">
            <aside className="bg-white rounded-[28px] p-6 border border-gray-100 shadow-sm space-y-5">
              <div className="flex items-center justify-between pb-1">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#D89201]" />
                  <h3 className="font-bold text-xs text-[#0C0C20]">Metrik Prestasi</h3>
                </div>
                <span className="bg-gray-100 text-gray-500 text-[10px] font-semibold px-2.5 py-0.5 rounded-full">
                  Q4 • 2026
                </span>
              </div>

              <Link
                href="/competition/tersimpan"
                title="Lihat daftar lomba tersimpan"
                className="flex items-center justify-between pt-2 group"
              >
                <div>
                  <div className="text-3xl font-extrabold text-[#0C0C20] tracking-tight">
                    {metrics.savedCompetitionsCount}
                  </div>
                  <div className="text-xs text-gray-500 mt-0.5 group-hover:text-[#D89201] transition-colors">
                    Lomba Tersimpan ↗
                  </div>
                </div>
                <div className="w-10 h-10 rounded-full bg-gray-50 border border-gray-100 flex items-center justify-center text-gray-400">
                  <Bookmark className="w-4 h-4 text-gray-500" />
                </div>
              </Link>

              <div className="border-t border-gray-100" />

              <div className="flex items-center justify-between pt-1">
                <div>
                  <div className="flex items-center">
                    <span className="text-3xl font-extrabold text-[#0C0C20] tracking-tight">
                      {metrics.pendingInvitationsCount}
                    </span>
                    <span className="bg-[#FEDC8A] text-[#0C0C20] text-[10px] font-bold px-2 py-0.5 rounded-full ml-2">
                      Baru
                    </span>
                  </div>
                  <div className="text-xs text-gray-500 mt-0.5">Undangan Masuk</div>
                </div>
                <div className="w-10 h-10 rounded-full bg-amber-50 border border-amber-100 flex items-center justify-center text-[#D89201]">
                  <Mail className="w-4 h-4 text-[#D89201]" />
                </div>
              </div>

              <div className="border-t border-gray-100" />

              <div className="flex items-center justify-between pt-1">
                <div>
                  <div className="flex items-center">
                    <span className="text-3xl font-extrabold text-[#0C0C20] tracking-tight">
                      {formatRating(metrics.reputationScore)}
                    </span>
                    <span className="text-amber-400 text-xl font-bold ml-1">★</span>
                  </div>
                  <div className="text-xs text-gray-500 mt-0.5">Skor Reputasi (Anti-Free Rider)</div>
                </div>
                <div className="w-10 h-10 rounded-full bg-gray-50 border border-gray-100 flex items-center justify-center text-gray-400">
                  <Trophy className="w-4 h-4 text-gray-500" />
                </div>
              </div>

              <div className="border-t border-gray-100" />

              <div className="flex items-center justify-between pt-1">
                <div>
                  <div className="text-3xl font-extrabold text-[#0C0C20] tracking-tight">
                    {metrics.reviewsCount}
                  </div>
                  <div className="text-xs text-gray-500 mt-0.5">Rapor Kolaborasi Diterima</div>
                </div>
                <div className="w-10 h-10 rounded-full bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-500">
                  <ShieldCheck className="w-4 h-4 text-emerald-500" />
                </div>
              </div>
            </aside>

            <article className="bg-[#FEDC8A] rounded-[24px] p-6 text-[#0C0C20] shadow-sm relative overflow-hidden">
              <h3 className="font-bold text-sm text-[#0C0C20] mb-1.5">
                Selesai Lomba? Isi Rapor Kolaborasi
              </h3>
              <p className="text-xs text-[#0C0C20]/80 leading-relaxed mb-5">
                Bantu jaga ekosistem mahasiswa bebas free-rider dengan ulasan sejawat yang jujur.
                {metrics.pendingReviewsCount > 0 && (
                  <>
                    {" "}
                    <strong>{metrics.pendingReviewsCount} rekan setim</strong> menunggu
                    penilaianmu.
                  </>
                )}
              </p>

              <button
                type="button"
                onClick={() => setIsReviewModalOpen(true)}
                className="bg-[#0C0C20] hover:bg-gray-800 text-white text-xs font-bold py-3 rounded-xl w-full text-center transition-colors cursor-pointer shadow-sm"
              >
                Buka Form Evaluasi
              </button>
            </article>
          </div>
        </div>
      </main>

      <ReviewModal
        open={isReviewModalOpen}
        teammates={teammates}
        onClose={() => setIsReviewModalOpen(false)}
        onSubmitted={() => {
          loadTeammates();
          loadOverview();
        }}
      />

      <InviteModal
        open={isInviteModalOpen}
        receiver={recommendedPeer}
        defaultCompetitionId={urgentComp?.id}
        onClose={() => setIsInviteModalOpen(false)}
        onSent={() => setIsInviteSent(true)}
      />

      <footer className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 text-xs text-gray-400 text-center sm:text-left border-t border-gray-200/50 mt-6">
        © 2026 SobatPodium. Platform Agregator Kompetisi Mahasiswa Indonesia
      </footer>
    </div>
  );
}
