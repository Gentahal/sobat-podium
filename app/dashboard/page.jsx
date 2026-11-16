"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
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
  getCurrentUserId,
  invitationsApi,
  matchmakingApi,
  profilApi,
  reviewsApi,
} from "@/lib/api";

export default function DashboardPage() {
  const [userId, setUserId] = useState(1);
  const [userName, setUserName] = useState("Daniartha");
  const [facultyHeader, setFacultyHeader] = useState(
    "FAKULTAS INFORMATIKA • S1 REKAYASA PERANGKAT LUNAK"
  );
  const [invitationStatus, setInvitationStatus] = useState("pending");
  const [openToCollaborate, setOpenToCollaborate] = useState(true);
  const [skills, setSkills] = useState([
    "UI/UX Design",
    "Figma",
    "React.js",
    "Prototyping",
    "Pitch Deck",
  ]);
  const [isInviteSent, setIsInviteSent] = useState(false);

  const [metrics, setMetrics] = useState({
    savedCompetitionsCount: 4,
    pendingInvitationsCount: 3,
    reputationScore: 4.9,
    completedCompetitionsCount: 4,
  });

  const [activeInvite, setActiveInvite] = useState({
    id: 1,
    role: "Lead UI/UX Designer",
    sender: {
      id: 2,
      name: "Sarah Salsabila",
      faculty: "Informatika • FIF-23",
      avatarUrl:
        "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80",
    },
    competition: {
      id: 1,
      title: "Gemastik XVII UX Design",
    },
  });

  const [urgentComp, setUrgentComp] = useState({
    id: 1,
    title: "Gemastik XVII Divisi UX Design",
    organizer: "PUSPRESNAS KEMDIKBUDRISTEK",
    level: "Tingkat Nasional",
    daysRemaining: 2,
    neededRoleLabel: "Butuh 1 Hacker lagi",
  });

  const [recommendedPeer, setRecommendedPeer] = useState({
    id: 2,
    name: "Faras Aulia Prake",
    faculty: "MBTI • FEB-22",
    reputationScore: 4.9,
    completedCompetitionsCount: 6,
    roleTitle: "Hustler / Business & Pitch Strategist",
    avatarUrl:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80",
    skills: ["KTI", "Public Speaking", "PR Strategy"],
  });

  // State Modal Evaluasi Rapor Kolaborasi (US-07)
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [teammates, setTeammates] = useState([]);
  const [selectedTeammateId, setSelectedTeammateId] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewFeedback, setReviewFeedback] = useState("");
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  useEffect(() => {
    const activeId = getCurrentUserId();

    dashboardApi
      .getOverview(activeId)
      .then((data) => {
        setUserId(activeId);
        if (data?.user) {
          setUserName(data.user.name || "Daniartha");
          setOpenToCollaborate(Boolean(data.user.openToCollaborate));
          if (data.user.faculty) {
            setFacultyHeader(
              `${data.user.faculty}${
                data.user.roleTitle ? ` • ${data.user.roleTitle}` : ""
              }`.toUpperCase()
            );
          }
        }

        if (data?.metrics) {
          setMetrics({
            savedCompetitionsCount: data.metrics.savedCompetitionsCount ?? 0,
            pendingInvitationsCount: data.metrics.pendingInvitationsCount ?? 0,
            reputationScore: data.metrics.reputationScore ?? 4.9,
            completedCompetitionsCount:
              data.metrics.completedCompetitionsCount ?? 0,
          });
        }

        if (Array.isArray(data?.recentInvitations) && data.recentInvitations.length > 0) {
          const inv = data.recentInvitations[0];
          setActiveInvite({
            id: inv.id,
            role: inv.role || "Lead UI/UX Designer",
            sender: {
              id: inv.sender?.id || 2,
              name: inv.sender?.name || "Sarah Salsabila",
              faculty: inv.sender?.faculty || "Informatika • FIF",
              avatarUrl:
                inv.sender?.avatarUrl ||
                "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80",
            },
            competition: {
              id: inv.competition?.id || 1,
              title: inv.competition?.title || "Gemastik XVII UX Design",
            },
          });
          setInvitationStatus(inv.status || "pending");
        }

        const compSource =
          data?.urgentCompetitions?.[0] || data?.savedCompetitions?.[0];
        if (compSource) {
          setUrgentComp({
            id: compSource.id,
            title: compSource.title,
            organizer: (
              compSource.organizer || "PUSPRESNAS KEMDIKBUDRISTEK"
            ).toUpperCase(),
            level: compSource.level
              ? `Tingkat ${compSource.level}`
              : "Tingkat Nasional",
            daysRemaining: compSource.daysRemaining ?? 2,
            neededRoleLabel: compSource.requiredSkills?.[0]
              ? `Butuh ${compSource.requiredSkills[0]}`
              : "Butuh 1 Hacker lagi",
          });
        }
      })
      .catch(() => {});

    profilApi
      .getProfile(activeId)
      .then((profile) => {
        if (Array.isArray(profile?.skills) && profile.skills.length > 0) {
          setSkills(profile.skills);
        }
        if (profile?.faculty && profile?.major) {
          setFacultyHeader(`${profile.faculty} • ${profile.major}`.toUpperCase());
        }
      })
      .catch(() => {});

    matchmakingApi
      .getCandidates({ openOnly: true })
      .then((candidates) => {
        if (Array.isArray(candidates)) {
          const peer = candidates.find((c) => Number(c.id) !== Number(activeId));
          if (peer) {
            setRecommendedPeer({
              id: peer.id,
              name: peer.name,
              faculty: `${peer.faculty}${peer.major ? ` • ${peer.major}` : ""}`,
              reputationScore: Number(peer.reputationScore || 4.9),
              completedCompetitionsCount: peer.completedCompetitionsCount ?? 4,
              roleTitle: peer.roleTitle || "Hustler / Business Strategist",
              avatarUrl:
                peer.avatarUrl ||
                "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80",
              skills:
                Array.isArray(peer.skills) && peer.skills.length > 0
                  ? peer.skills.slice(0, 3)
                  : ["KTI", "Public Speaking", "PR Strategy"],
            });
          }
        }
      })
      .catch(() => {});

    reviewsApi
      .getTeammates(activeId)
      .then((list) => {
        if (Array.isArray(list) && list.length > 0) {
          setTeammates(list);
          setSelectedTeammateId(String(list[0].teammate?.id || ""));
        }
      })
      .catch(() => {});
  }, []);

  const handleToggleAvailability = async () => {
    const nextValue = !openToCollaborate;
    setOpenToCollaborate(nextValue);
    try {
      await profilApi.toggleAvailability(userId, nextValue);
    } catch {
      // Tetap pertahankan UI responsif jika offline
    }
  };

  const handleAcceptInvite = async () => {
    setInvitationStatus("accepted");
    setOpenToCollaborate(false);
    setMetrics((prev) => ({
      ...prev,
      pendingInvitationsCount: Math.max(0, prev.pendingInvitationsCount - 1),
    }));
    try {
      await invitationsApi.respondInvitation(activeInvite.id, "accepted");
    } catch {
      // Fallback ke state lokal jika gagal
    }
  };

  const handleRejectInvite = async () => {
    setInvitationStatus("rejected");
    setMetrics((prev) => ({
      ...prev,
      pendingInvitationsCount: Math.max(0, prev.pendingInvitationsCount - 1),
    }));
    try {
      await invitationsApi.respondInvitation(activeInvite.id, "rejected");
    } catch {
      // Fallback ke state lokal jika gagal
    }
  };

  const handleAddSkill = async () => {
    const newSkill = prompt("Masukkan keahlian baru:");
    if (newSkill && newSkill.trim() && !skills.includes(newSkill.trim())) {
      const updated = [...skills, newSkill.trim()];
      setSkills(updated);
      try {
        await profilApi.updateSkills(userId, updated);
      } catch {
        // Fallback state lokal
      }
    }
  };

  const handleInviteRecommendedPeer = async () => {
    if (isInviteSent) return;
    setIsInviteSent(true);
    try {
      await invitationsApi.sendInvitation({
        senderId: userId,
        receiverId: recommendedPeer.id,
        competitionId: urgentComp?.id || 1,
        role: recommendedPeer.roleTitle || "Kolaborator Tim",
        message: `Halo ${recommendedPeer.name}! Saya tertarik mengajak kamu berkolaborasi di tim kami untuk kompetisi "${urgentComp?.title || "Gemastik XVII"}". Yuk bergabung!`,
      });
    } catch {
      // Fallback jika sudah dikirim atau offline
    }
  };

  const handleSubmitPeerReview = async (e) => {
    e.preventDefault();
    if (!reviewComment.trim() || reviewComment.trim().length < 5) {
      setReviewFeedback("Ulasan minimal 5 karakter.");
      return;
    }
    setIsSubmittingReview(true);
    setReviewFeedback("");

    const selectedEntry = teammates.find(
      (t) => String(t.teammate?.id) === String(selectedTeammateId)
    );
    const revieweeId = selectedEntry?.teammate?.id || recommendedPeer.id || 2;
    const competitionId =
      selectedEntry?.competition?.id || urgentComp?.id || 1;
    const roleInTeam =
      selectedEntry?.roleInTeam || recommendedPeer.roleTitle || "Anggota Tim";

    try {
      await reviewsApi.createReview({
        reviewerId: userId,
        revieweeId,
        competitionId,
        roleInTeam,
        rating: reviewRating,
        comment: reviewComment.trim(),
      });
      setReviewFeedback("✓ Rapor Kolaborasi berhasil dikirim!");
      setReviewComment("");
      setTimeout(() => {
        setIsReviewModalOpen(false);
        setReviewFeedback("");
      }, 1200);
    } catch (err) {
      setReviewFeedback(err?.message || "Gagal menyimpan Rapor Kolaborasi.");
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const firstName = userName.split(" ")[0] || "Dimas";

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
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-semibold transition-all cursor-pointer ${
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
              </button>

              <span className="text-gray-300">|</span>
              <span className="text-xs text-gray-500 font-medium">Semester 5</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 space-y-6">
            <section className="bg-[#0C0C20] rounded-[28px] p-6 sm:p-8 text-white relative overflow-hidden shadow-sm">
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
                        12+ Tim Aktif
                      </span>
                      <div className="text-[11px] text-gray-400 mt-0.5">
                        Terdaftar di {metrics.savedCompetitionsCount || 4} kompetisi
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
                    <span>⚡</span> Terbuka untuk Hackathon &amp; Gemastik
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

                  {invitationStatus === "pending" ? (
                    <div className="mt-3.5">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-full overflow-hidden bg-gray-200 shrink-0">
                          <img
                            src={activeInvite.sender.avatarUrl}
                            alt={activeInvite.sender.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div>
                          <div className="text-xs font-bold text-[#0C0C20]">
                            {activeInvite.sender.name}
                          </div>
                          <div className="text-[10px] text-gray-400">
                            {activeInvite.sender.faculty}
                          </div>
                        </div>
                      </div>

                      <p className="text-xs text-gray-600 mt-2.5 leading-relaxed">
                        Mengajak bergabung ke{" "}
                        <span className="font-bold text-[#0C0C20]">
                          {activeInvite.competition.title}
                        </span>{" "}
                        sebagai{" "}
                        <span className="font-bold text-[#0C0C20]">
                          {activeInvite.role}
                        </span>
                        .
                      </p>
                    </div>
                  ) : invitationStatus === "accepted" ? (
                    <div className="mt-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs">
                      <div className="font-bold flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" /> Undangan Diterima!
                      </div>
                      <div className="text-[11px] text-emerald-700 mt-0.5">
                        Anda telah bergabung ke tim {activeInvite.sender.name} (
                        {activeInvite.competition.title}). Status Open to Collaborate otomatis dinonaktifkan.
                      </div>
                    </div>
                  ) : (
                    <div className="mt-4 p-3 rounded-xl bg-gray-50 border border-gray-200 text-gray-600 text-xs">
                      <div className="font-bold flex items-center gap-1">
                        <X className="w-3.5 h-3.5" /> Undangan Ditolak
                      </div>
                      <div className="text-[11px] text-gray-500 mt-0.5">
                        Undangan dari {activeInvite.sender.name} telah diarsipkan.
                      </div>
                    </div>
                  )}
                </div>

                {invitationStatus === "pending" && (
                  <div className="flex items-center gap-2.5 pt-3 mt-4">
                    <button
                      type="button"
                      onClick={handleAcceptInvite}
                      className="bg-[#D89201] hover:bg-[#FEC008] text-[#0C0C20] font-bold text-xs py-2 px-5 rounded-full flex-1 text-center transition-colors cursor-pointer"
                    >
                      Terima
                    </button>
                    <button
                      type="button"
                      onClick={handleRejectInvite}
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
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 bg-orange-50 text-orange-600 border border-orange-100 text-[10px] font-bold px-2.5 py-1 rounded-full">
                      <Flame className="w-3 h-3 text-orange-500 fill-orange-500" />
                      Urgensi Tinggi
                    </span>
                    <span className="inline-flex items-center gap-1 bg-[#FEE2E2] text-[#DC2626] border border-red-200 text-[10px] font-bold px-2.5 py-1 rounded-full animate-pulse">
                      <Hourglass className="w-3 h-3" />
                      Sisa {urgentComp.daysRemaining} Hari!
                    </span>
                  </div>

                  <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mt-3.5 mb-1 line-clamp-1">
                    {urgentComp.organizer}
                  </div>

                  <h3 className="text-sm font-bold text-[#0C0C20] leading-snug">
                    {urgentComp.title}
                  </h3>

                  <div className="text-xs text-gray-500 mt-2 flex items-center">
                    <span>Status Tim:</span>
                    <span className="bg-rose-50 text-rose-600 border border-rose-100 px-2 py-0.5 rounded-full text-[10px] font-semibold ml-1.5">
                      {urgentComp.neededRoleLabel}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-3 border-t border-gray-100 mt-4">
                  <span className="text-[11px] text-gray-400">{urgentComp.level}</span>
                  <Link
                    href={`/competition/${urgentComp.id || 1}`}
                    className="text-xs font-bold text-[#0C0C20] hover:text-[#D89201] flex items-center gap-1 transition-colors"
                  >
                    <span>Buka Detail Lomba</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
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

                  <div className="flex items-center gap-2.5 mt-3">
                    <div className="w-9 h-9 rounded-full overflow-hidden bg-gray-200 shrink-0">
                      <img
                        src={recommendedPeer.avatarUrl}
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
                      </div>
                      <div className="text-[10px] text-gray-600 font-medium flex items-center gap-1 mt-0.5">
                        <span className="text-amber-500">
                          ★ = {Number(recommendedPeer.reputationScore).toFixed(1)}
                        </span>
                        <span className="text-gray-400">
                          ({recommendedPeer.completedCompetitionsCount} Lomba)
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {recommendedPeer.skills.map((skill) => (
                      <span
                        key={skill}
                        className="bg-[#FEDC8A] text-[#0C0C20] text-[10px] font-bold px-2.5 py-0.5 rounded-full"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-3.5">
                  <button
                    type="button"
                    onClick={handleInviteRecommendedPeer}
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

              <div className="flex items-center justify-between pt-2">
                <div>
                  <div className="text-3xl font-extrabold text-[#0C0C20] tracking-tight">
                    {metrics.savedCompetitionsCount}
                  </div>
                  <div className="text-xs text-gray-500 mt-0.5">Lomba Tersimpan</div>
                </div>
                <div className="w-10 h-10 rounded-full bg-gray-50 border border-gray-100 flex items-center justify-center text-gray-400">
                  <Bookmark className="w-4 h-4 text-gray-500" />
                </div>
              </div>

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
                      {Number(metrics.reputationScore).toFixed(1)}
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
                  <div className="text-3xl font-extrabold text-[#0C0C20] tracking-tight">98%</div>
                  <div className="text-xs text-gray-500 mt-0.5">Review Positif Tim</div>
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

      {isReviewModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-xl border border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-extrabold text-[#0C0C20]">
                Form Rapor Kolaborasi (Peer Review)
              </h3>
              <button
                type="button"
                onClick={() => setIsReviewModalOpen(false)}
                className="text-gray-400 hover:text-[#0C0C20] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitPeerReview} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#0C0C20] mb-1.5">
                  Pilih Rekan Tim
                </label>
                <select
                  value={selectedTeammateId}
                  onChange={(e) => setSelectedTeammateId(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-xs text-[#0C0C20] focus:outline-none focus:border-[#D89201]"
                >
                  {teammates.length > 0 ? (
                    teammates.map((item) => (
                      <option
                        key={item.invitationId}
                        value={String(item.teammate?.id)}
                      >
                        {item.teammate?.name} — {item.competition?.title}
                      </option>
                    ))
                  ) : (
                    <option value={String(recommendedPeer.id)}>
                      {recommendedPeer.name} ({recommendedPeer.faculty})
                    </option>
                  )}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#0C0C20] mb-1.5">
                  Rating Kontribusi (1 - 5 Bintang)
                </label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition-colors ${
                        reviewRating >= star
                          ? "bg-[#FEDC8A] border-[#D89201] text-[#0C0C20]"
                          : "bg-gray-50 border-gray-200 text-gray-400"
                      }`}
                    >
                      ★ {star}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#0C0C20] mb-1.5">
                  Ulasan Kinerja &amp; Komitmen
                </label>
                <textarea
                  rows={3}
                  required
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Tuliskan ulasan objektif mengenai kontribusi rekan tim selama kompetisi..."
                  className="w-full rounded-xl border border-gray-200 p-3 text-xs text-[#0C0C20] focus:outline-none focus:border-[#D89201]"
                />
              </div>

              {reviewFeedback && (
                <p className="text-xs font-semibold text-[#D89201]">
                  {reviewFeedback}
                </p>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsReviewModalOpen(false)}
                  className="px-4 py-2 rounded-full text-xs font-semibold text-gray-600 bg-gray-100 hover:bg-gray-200 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingReview}
                  className="px-5 py-2 rounded-full text-xs font-bold text-[#0C0C20] bg-[#D89201] hover:bg-[#FEC008] disabled:opacity-60 cursor-pointer"
                >
                  {isSubmittingReview ? "Menyimpan..." : "Kirim Rapor"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <footer className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 text-xs text-gray-400 text-center sm:text-left border-t border-gray-200/50 mt-6">
        © 2026 SobatPodium. Platform Agregator Kompetisi Mahasiswa Indonesia
      </footer>
    </div>
  );
}
