"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import {
  getCurrentUserId,
  invitationsApi,
  profilApi,
  reviewsApi,
} from "@/lib/api";

const INITIAL_INCOMING = [
  {
    id: 1,
    role: "Hipster (Lead UI/UX)",
    message:
      "Halo, tim kami membutuhkan 1 Lead UI/UX Designer untuk finalisasi proposal & prototipe Figma GEMASTIK XVII. Kami melihat portofolio Behance kamu sangat relevan. Bersedia bergabung?",
    status: "pending",
    createdAt: "2026-11-16T07:00:00.000Z",
    sender: {
      id: 2,
      name: "Sarah Salsabila",
      faculty: "FIK • DKV",
      roleTitle: "Hustler / Business Strategist",
      avatarUrl: "https://i.pravatar.cc/100?img=5",
      reputationScore: 4.9,
    },
    competition: {
      id: 1,
      title: "GEMASTIK XVII: Divisi UX Design",
      category: "UI/UX",
      deadline: "2026-11-18T07:30:00.000Z",
    },
  },
  {
    id: 2,
    role: "Hacker (Frontend)",
    message:
      "Halo Dimas, kami butuh frontend engineer untuk slicing komponen UI dan dashboard React.js. Proyek sudah 60% siap dan repositori GitHub telah distrukturisasi rapi.",
    status: "pending",
    createdAt: "2026-11-16T06:00:00.000Z",
    sender: {
      id: 3,
      name: "Farhan Rizky",
      faculty: "FIF • Informatika",
      roleTitle: "Hacker / Fullstack Engineer",
      avatarUrl: "https://i.pravatar.cc/100?img=12",
      reputationScore: 4.9,
    },
    competition: {
      id: 2,
      title: "Compfest 17 - Software Eng.",
      category: "Software Development",
      deadline: "2026-11-19T07:30:00.000Z",
    },
  },
  {
    id: 3,
    role: "Hustler (Biz Deck)",
    message:
      "Terima kasih sudah bergabung untuk menyusun Business Case Deck bersama tim kami!",
    status: "accepted",
    respondedAt: "2026-10-24T07:20:00.000Z",
    sender: {
      id: 4,
      name: "Sarah Nabila",
      faculty: "FEB • Manajemen",
      roleTitle: "Hustler",
      avatarUrl: "https://i.pravatar.cc/100?img=9",
      reputationScore: 4.9,
    },
    competition: {
      id: 3,
      title: "The 15th National Case ITB",
      category: "Business Case",
      deadline: "2026-11-25T07:30:00.000Z",
    },
  },
];

const INITIAL_OUTGOING = [
  {
    id: 101,
    role: "Hacker / AI & Data Scientist",
    message:
      "Halo Nadia! Kami sedang membentuk tim lintas fakultas untuk kompetisi inovasi AI dan membutuhkan Data Scientist. Yuk bergabung!",
    status: "pending",
    createdAt: "2026-11-16T05:00:00.000Z",
    receiver: {
      id: 4,
      name: "Nadia Kusuma",
      faculty: "Fakultas Informatika (FIF)",
      roleTitle: "Hacker / AI & Data Scientist",
      avatarUrl: "https://api.dicebear.com/9.x/avataaars/svg?seed=Nadia",
      reputationScore: 5.0,
    },
    competition: {
      id: 4,
      title: "Data Science Indonesia Challenge 2026",
      category: "Data Science",
      deadline: "2026-11-22T07:30:00.000Z",
    },
  },
];

function computeDaysLeft(deadline) {
  if (!deadline) return 2;
  const diff = new Date(deadline).getTime() - Date.now();
  return Math.max(1, Math.ceil(diff / (1000 * 60 * 60 * 24)));
}

export default function InboxPage() {
  const [userId, setUserId] = useState(1);
  const [isAvailable, setIsAvailable] = useState(true);
  const [activeTab, setActiveTab] = useState("masuk");
  const [incoming, setIncoming] = useState(INITIAL_INCOMING);
  const [outgoing, setOutgoing] = useState(INITIAL_OUTGOING);
  const [teammates, setTeammates] = useState([]);
  const [reputationScore, setReputationScore] = useState(4.9);

  // Modal Form Rapor Kolaborasi (US-07)
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [selectedTeammateId, setSelectedTeammateId] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewStatusMsg, setReviewStatusMsg] = useState("");
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  useEffect(() => {
    const activeId = getCurrentUserId();

    profilApi
      .getProfile(activeId)
      .then((profile) => {
        setUserId(activeId);
        if (profile) {
          setIsAvailable(Boolean(profile.openToCollaborate));
          if (profile.reputationScore) {
            setReputationScore(Number(profile.reputationScore));
          }
        }
      })
      .catch(() => {});

    invitationsApi
      .getInbox(activeId)
      .then((res) => {
        if (Array.isArray(res?.incoming) && res.incoming.length > 0) {
          setIncoming(res.incoming);
        }
        if (Array.isArray(res?.outgoing)) {
          setOutgoing(res.outgoing);
        }
      })
      .catch(() => {});

    reviewsApi
      .getTeammates(activeId)
      .then((list) => {
        if (Array.isArray(list)) {
          setTeammates(list);
          if (list.length > 0) {
            setSelectedTeammateId(String(list[0].teammate?.id || ""));
          }
        }
      })
      .catch(() => {});
  }, []);

  const handleToggleAvailability = async () => {
    const nextState = !isAvailable;
    setIsAvailable(nextState);
    try {
      await profilApi.toggleAvailability(userId, nextState);
    } catch {
      // Tetap pertahankan state UI
    }
  };

  const handleRespondInvitation = async (invitationId, status) => {
    setIncoming((prev) =>
      prev.map((inv) =>
        inv.id === invitationId
          ? { ...inv, status, respondedAt: new Date().toISOString() }
          : inv
      )
    );
    if (status === "accepted") {
      // FR-4: Otomatis nonaktifkan Open to Collaborate saat menerima undangan
      setIsAvailable(false);
    }

    try {
      await invitationsApi.respondInvitation(invitationId, status);
    } catch {
      // Fallback ke update lokal
    }
  };

  const handleCancelOutgoing = async (invitationId) => {
    setOutgoing((prev) => prev.filter((inv) => inv.id !== invitationId));
    try {
      await invitationsApi.cancelInvitation(invitationId);
    } catch {
      // Fallback ke update lokal
    }
  };

  const handleOpenReviewForTeammate = (teammateId) => {
    if (teammateId) {
      setSelectedTeammateId(String(teammateId));
    }
    setIsReviewModalOpen(true);
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!reviewComment.trim() || reviewComment.trim().length < 5) {
      setReviewStatusMsg("Ulasan minimal 5 karakter.");
      return;
    }

    setIsSubmittingReview(true);
    setReviewStatusMsg("");

    const matchedTeammate = teammates.find(
      (t) => String(t.teammate?.id) === String(selectedTeammateId)
    );
    const revieweeId =
      matchedTeammate?.teammate?.id ||
      incoming[0]?.sender?.id ||
      outgoing[0]?.receiver?.id ||
      2;
    const competitionId =
      matchedTeammate?.competition?.id ||
      incoming[0]?.competition?.id ||
      1;
    const roleInTeam =
      matchedTeammate?.roleInTeam || incoming[0]?.role || "Anggota Tim";

    try {
      await reviewsApi.createReview({
        reviewerId: userId,
        revieweeId,
        competitionId,
        roleInTeam,
        rating: reviewRating,
        comment: reviewComment.trim(),
      });
      setReviewStatusMsg("✓ Rapor Kolaborasi berhasil disimpan!");
      setReviewComment("");
      setTimeout(() => {
        setIsReviewModalOpen(false);
        setReviewStatusMsg("");
      }, 1200);
    } catch (err) {
      setReviewStatusMsg(err?.message || "Gagal menyimpan Rapor Kolaborasi.");
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const pendingIncomingCount = incoming.filter(
    (inv) => inv.status === "pending"
  ).length;
  const acceptedTotalCount =
    incoming.filter((inv) => inv.status === "accepted").length +
    outgoing.filter((inv) => inv.status === "accepted").length;

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#0C0C20] flex flex-col justify-between selection:bg-[#FEDC8A]">
      {/* TOP NAVBAR */}
      <Navbar active="inbox" inboxCount={pendingIncomingCount} />

      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 flex-1">
        {/* Breadcrumb */}
        <div className="mb-6">
          <div className="flex items-center gap-1 text-xs font-bold text-[#D89201] tracking-wider uppercase mb-1">
            <Link href="/inbox" className="hover:underline">
              INBOX
            </Link>
            <span className="text-[#D89201]">&gt;</span>
          </div>
        </div>

        {/* MAIN BENTO GRID LAYOUT */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT COLUMN (Col 1-8) */}
          <div className="lg:col-span-8 space-y-5">
            {/* Hero Banner Card*/}
            <section className="bg-[#0C0C20] rounded-[28px] p-6 sm:p-8 text-white relative overflow-hidden shadow-sm flex flex-col justify-between">
              {/* Efek Glow */}
              <div className="absolute -top-20 -right-20 w-80 h-80 bg-[#D89201]/10 rounded-full blur-3xl pointer-events-none" />

              <div className="relative z-10">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/10 text-[#FEDC8A] text-[11px] font-semibold tracking-wide mb-3">
                  <IconShield className="w-3.5 h-3.5" /> PROTOKOL ANTI-FREE-RIDER AKTIF
                </div>

                <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold tracking-tight text-white mb-3 leading-snug flex items-center gap-2">
                  KELOLA UNDANGAN TIM FORMAL ANDA <IconArrowRight className="w-6 h-6" />
                </h1>

                <p className="text-gray-300 text-xs sm:text-sm leading-relaxed max-w-xl mb-6">
                  Tolak atau terima tawaran kolaborasi lintas fakultas secara transparan tanpa beban canggung di DM media sosial. Setiap undangan diikat dengan pakta integritas dan rapor kompetisi.
                </p>
              </div>

              {/* Status Toggle*/}
              <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-white/10">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-2.5 h-2.5 rounded-full shadow-sm ${
                      isAvailable ? "bg-[#10B981]" : "bg-gray-500 animate-pulse"
                    }`}
                  ></div>
                  <div>
                    <div className="font-bold text-sm text-[#FEDC8A]">
                      Status: {isAvailable ? "Available (Open to Collaborate)" : "Not Available"}
                    </div>
                    <div className="text-[11px] text-gray-400">
                      Aktifkan agar profil kamu dapat ditemukan rekan lain
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleToggleAvailability}
                  className={`w-11 h-6 rounded-full transition-colors relative flex items-center cursor-pointer ${
                    isAvailable ? "bg-[#10B981]" : "bg-white/20 hover:bg-white/30"
                  }`}
                >
                  <div
                    className={`w-4 h-4 bg-white rounded-full absolute transition-transform shadow-md ${
                      isAvailable ? "translate-x-6" : "translate-x-1"
                    }`}
                  ></div>
                </button>
              </div>
            </section>

            {/* Tabs Navigation */}
            <div className="bg-white rounded-[24px] p-2 flex flex-wrap items-center justify-between shadow-sm border border-gray-100">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab("masuk")}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm transition cursor-pointer ${
                    activeTab === "masuk"
                      ? "bg-[#0C0C20] text-white font-bold shadow-xs"
                      : "text-gray-600 font-semibold hover:bg-gray-50"
                  }`}
                >
                  <IconInbox className="w-4 h-4" /> Undangan Masuk ({incoming.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("terkirim")}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm transition cursor-pointer ${
                    activeTab === "terkirim"
                      ? "bg-[#0C0C20] text-white font-bold shadow-xs"
                      : "text-gray-600 font-semibold hover:bg-gray-50"
                  }`}
                >
                  <IconSend className="w-4 h-4" /> Undangan Terkirim ({outgoing.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("rapor")}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm transition cursor-pointer ${
                    activeTab === "rapor"
                      ? "bg-[#0C0C20] text-white font-bold shadow-xs"
                      : "text-gray-500 font-semibold hover:bg-gray-50"
                  }`}
                >
                  <IconClipboard className="w-4 h-4" /> Menunggu Rapor ({teammates.length || 1})
                </button>
              </div>
              <div className="pr-4 text-xs font-medium text-gray-500 hidden md:flex items-center gap-1">
                Urutkan:{" "}
                <span className="text-[#0C0C20] font-bold cursor-pointer flex items-center gap-1">
                  Terkritis <IconChevronDown className="w-3 h-3" />
                </span>
              </div>
            </div>

            {/* TAB 1: UNDANGAN MASUK */}
            {activeTab === "masuk" && (
              <div className="flex flex-col gap-4">
                {incoming.map((inv) => {
                  const daysLeft = computeDaysLeft(inv.competition?.deadline);

                  if (inv.status === "accepted") {
                    return (
                      <div
                        key={inv.id}
                        className="bg-white rounded-[24px] border border-emerald-100 shadow-sm relative overflow-hidden mt-1"
                      >
                        <div className="h-1.5 w-full bg-[#10B981]"></div>

                        <div className="p-5 sm:p-6">
                          <div className="flex items-center justify-between mb-5 border-b border-gray-100 pb-4">
                            <div className="bg-emerald-50 text-emerald-600 border border-emerald-200 text-[10px] font-extrabold px-3 py-1.5 rounded-full flex items-center gap-1.5 uppercase tracking-wider">
                              <IconCheckCircle className="w-3.5 h-3.5" /> DITERIMA &amp; BERGABUNG
                            </div>
                            <div className="text-[10px] sm:text-[11px] text-gray-400 font-medium">
                              Dikonfirmasi
                            </div>
                          </div>

                          <div className="flex items-center justify-between mb-5">
                            <div className="flex items-center gap-3">
                              <img
                                src={
                                  inv.sender?.avatarUrl ||
                                  "https://i.pravatar.cc/100?img=9"
                                }
                                alt={inv.sender?.name || "Sender"}
                                className="w-10 h-10 rounded-full border border-gray-200 object-cover"
                              />
                              <div>
                                <h3 className="font-extrabold text-sm text-[#0C0C20]">
                                  {inv.sender?.name} ({inv.sender?.faculty})
                                </h3>
                                <div className="text-[11px] text-gray-500 font-medium mt-0.5">
                                  Kompetisi: {inv.competition?.title}
                                </div>
                              </div>
                            </div>
                            <span className="bg-[#FEDC8A] border border-amber-200/50 text-[#0C0C20] text-[10px] font-bold px-3 py-1.5 rounded-full hidden sm:flex items-center gap-1.5">
                              <IconTrendingUp className="w-3 h-3" /> {inv.role}
                            </span>
                          </div>

                          <div className="bg-amber-50 border border-amber-100 p-3.5 rounded-xl text-xs text-gray-700 flex gap-3 mb-5 items-start">
                            <IconAlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                            <p className="leading-relaxed">
                              <strong className="text-amber-800">
                                Protokol Komitmen:
                              </strong>{" "}
                              Status &ldquo;Tersedia&rdquo; otomatis dinonaktifkan untuk mencegah spam undangan baru saat kamu berada dalam tim aktif hingga perlombaan selesai.
                            </p>
                          </div>

                          <div className="flex items-center justify-between pt-1">
                            <div className="text-[10px] sm:text-[11px] text-gray-400 font-mono bg-gray-50 px-2.5 py-1.5 rounded border border-gray-100">
                              Tim: #SP-TEAM-{inv.id}
                            </div>
                            <Link
                              href="/dashboard"
                              className="text-[#D89201] text-xs font-bold hover:underline flex items-center gap-1.5"
                            >
                              Buka Workspace <IconArrowRight className="w-3.5 h-3.5" />
                            </Link>
                          </div>
                        </div>
                      </div>
                    );
                  }

                  if (inv.status === "rejected") {
                    return (
                      <div
                        key={inv.id}
                        className="bg-white rounded-[24px] p-5 border border-gray-200 text-gray-500 text-xs flex items-center justify-between"
                      >
                        <span>
                          Undangan dari <strong>{inv.sender?.name}</strong> untuk{" "}
                          <strong>{inv.competition?.title}</strong> telah ditolak.
                        </span>
                        <span className="px-2.5 py-1 rounded-full bg-gray-100 text-gray-600 font-semibold text-[10px]">
                          Ditolak
                        </span>
                      </div>
                    );
                  }

                  return (
                    <div
                      key={inv.id}
                      className="bg-white rounded-[24px] p-5 sm:p-6 border-l-[5px] border-l-red-500 border border-gray-100 shadow-sm relative hover:border-gray-200 transition-all"
                    >
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={
                              inv.sender?.avatarUrl ||
                              "https://i.pravatar.cc/100?img=5"
                            }
                            alt={inv.sender?.name || "Sender"}
                            className="w-12 h-12 rounded-full border border-gray-200 object-cover"
                          />
                          <div>
                            <h3 className="font-extrabold text-sm sm:text-base text-[#0C0C20]">
                              {inv.sender?.name}
                            </h3>
                            <div className="flex items-center gap-2 mt-1">
                              <span className="bg-emerald-50 border border-emerald-100 text-emerald-600 text-[9px] px-2 py-0.5 rounded-md font-bold uppercase tracking-wider">
                                Anti Free-Rider
                              </span>
                              <span className="text-gray-500 text-[11px] font-medium flex items-center gap-1">
                                <IconAcademic className="w-3 h-3" />{" "}
                                {inv.sender?.faculty}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="bg-gray-50 px-3 py-1.5 rounded-xl border border-gray-100 text-xs font-bold flex items-center gap-1">
                          <IconStar className="w-3.5 h-3.5 text-[#D89201] fill-[#D89201]" />{" "}
                          {Number(inv.sender?.reputationScore || 4.9).toFixed(1)}{" "}
                          <span className="text-gray-400 text-[10px] font-medium ml-1 hidden sm:inline">
                            (Terverifikasi)
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2 mb-4">
                        <span className="bg-gray-50 border border-gray-200 text-gray-700 text-[10px] sm:text-xs font-bold px-3 py-1.5 rounded-full flex items-center gap-1.5">
                          <IconTrophy className="w-3 h-3" />{" "}
                          {inv.competition?.title}
                        </span>
                        <span className="bg-[#FEE2E2] border border-red-200 text-[#DC2626] text-[10px] sm:text-xs font-bold px-3 py-1.5 rounded-full flex items-center gap-1.5">
                          <IconFlame className="w-3 h-3" /> Sisa {daysLeft} Hari
                        </span>
                        <span className="bg-[#FEDC8A] border border-amber-200/50 text-[#0C0C20] text-[10px] sm:text-xs font-bold px-3 py-1.5 rounded-full flex items-center gap-1.5">
                          <IconPalette className="w-3 h-3" /> {inv.role}
                        </span>
                      </div>

                      <div className="bg-gray-50 border border-gray-100 rounded-2xl p-4 text-xs text-gray-600 mb-5 leading-relaxed font-medium">
                        &ldquo;{inv.message}&rdquo;
                      </div>

                      <div className="flex justify-end gap-3">
                        <button
                          type="button"
                          onClick={() =>
                            handleRespondInvitation(inv.id, "rejected")
                          }
                          className="px-5 py-2.5 rounded-xl text-xs font-bold text-gray-600 border border-gray-200 hover:bg-gray-50 transition cursor-pointer"
                        >
                          Tolak Sopan
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleRespondInvitation(inv.id, "accepted")
                          }
                          className="px-5 py-2.5 rounded-xl text-xs font-bold bg-[#D89201] text-[#0C0C20] hover:bg-[#FEC008] transition flex items-center gap-2 cursor-pointer shadow-2xs"
                        >
                          <IconUserCheck className="w-3.5 h-3.5" /> Terima &amp; Gabung
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* TAB 2: UNDANGAN TERKIRIM */}
            {activeTab === "terkirim" && (
              <div className="flex flex-col gap-4">
                {outgoing.length === 0 ? (
                  <div className="bg-white rounded-[24px] p-10 text-center border border-gray-100 shadow-sm">
                    <p className="text-sm font-bold text-gray-700">
                      Belum ada undangan keluar.
                    </p>
                    <p className="text-xs text-gray-500 mt-1 mb-4">
                      Cari kandidat di halaman Matchmaking atau Buat Tim untuk mengirim undangan kolaborasi.
                    </p>
                    <Link
                      href="/matchmaking"
                      className="inline-flex items-center gap-1.5 bg-[#D89201] text-[#0C0C20] font-bold text-xs px-5 py-2.5 rounded-full"
                    >
                      Eksplor Matchmaking
                    </Link>
                  </div>
                ) : (
                  outgoing.map((inv) => (
                    <div
                      key={inv.id}
                      className="bg-white rounded-[24px] p-5 sm:p-6 border border-gray-100 shadow-sm"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={
                              inv.receiver?.avatarUrl ||
                              "https://i.pravatar.cc/100?img=15"
                            }
                            alt={inv.receiver?.name || "Receiver"}
                            className="w-11 h-11 rounded-full border border-gray-200 object-cover"
                          />
                          <div>
                            <h3 className="font-extrabold text-sm text-[#0C0C20]">
                              Kepada: {inv.receiver?.name}
                            </h3>
                            <p className="text-xs text-gray-500">
                              {inv.receiver?.faculty} • {inv.role}
                            </p>
                          </div>
                        </div>
                        <span
                          className={`text-[10px] font-bold px-3 py-1 rounded-full uppercase ${
                            inv.status === "accepted"
                              ? "bg-emerald-50 text-emerald-600 border border-emerald-200"
                              : inv.status === "rejected"
                              ? "bg-red-50 text-red-600 border border-red-200"
                              : "bg-amber-50 text-amber-700 border border-amber-200"
                          }`}
                        >
                          {inv.status}
                        </span>
                      </div>

                      <div className="text-xs font-semibold text-gray-700 mb-2">
                        Lomba: {inv.competition?.title}
                      </div>

                      <p className="bg-gray-50 border border-gray-100 rounded-xl p-3 text-xs text-gray-600 mb-4">
                        &ldquo;{inv.message}&rdquo;
                      </p>

                      {inv.status === "pending" && (
                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={() => handleCancelOutgoing(inv.id)}
                            className="px-4 py-2 rounded-xl text-xs font-bold text-red-600 border border-red-200 hover:bg-red-50 transition cursor-pointer"
                          >
                            Batalkan Undangan
                          </button>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}

            {/* TAB 3: MENUNGGU RAPOR */}
            {activeTab === "rapor" && (
              <div className="flex flex-col gap-4">
                {teammates.length > 0 ? (
                  teammates.map((item) => (
                    <div
                      key={item.invitationId}
                      className="bg-white rounded-[24px] p-5 sm:p-6 border border-gray-100 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={
                            item.teammate?.avatarUrl ||
                            "https://i.pravatar.cc/100?img=9"
                          }
                          alt={item.teammate?.name || "Rekan"}
                          className="w-12 h-12 rounded-full border border-gray-200 object-cover"
                        />
                        <div>
                          <h3 className="font-extrabold text-sm text-[#0C0C20]">
                            {item.teammate?.name}
                          </h3>
                          <p className="text-xs text-gray-500">
                            {item.teammate?.faculty} • {item.roleInTeam}
                          </p>
                          <p className="text-[11px] font-semibold text-[#D89201] mt-0.5">
                            {item.competition?.title}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          handleOpenReviewForTeammate(item.teammate?.id)
                        }
                        className="px-5 py-2.5 rounded-xl text-xs font-bold bg-[#0C0C20] text-white hover:bg-[#D89201] hover:text-[#0C0C20] transition cursor-pointer shrink-0"
                      >
                        Isi Rapor Kolaborasi ★
                      </button>
                    </div>
                  ))
                ) : (
                  <div className="bg-white rounded-[24px] p-6 border border-gray-100 shadow-sm flex items-center justify-between">
                    <div>
                      <h3 className="font-extrabold text-sm text-[#0C0C20]">
                        Sarah Putri Wijaya — GEMASTIK XVII
                      </h3>
                      <p className="text-xs text-gray-500 mt-1">
                        Berikan penilaian Rapor Kolaborasi pasca-lomba untuk menjaga reputasi bebas free-rider.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsReviewModalOpen(true)}
                      className="px-5 py-2.5 rounded-xl text-xs font-bold bg-[#0C0C20] text-white hover:bg-[#D89201] hover:text-[#0C0C20] transition cursor-pointer shrink-0"
                    >
                      Beri Nilai ★
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* RIGHT COLUMN (Col 9-12 Sidebar) */}
          <div className="lg:col-span-4 space-y-6">
            {/* Metrics Widget */}
            <aside className="bg-white rounded-[28px] p-6 border border-gray-100 shadow-sm space-y-5">
              <div className="flex items-center justify-between pb-1">
                <div className="flex items-center gap-2">
                  <IconChart className="w-4 h-4 text-[#0C0C20]" />
                  <h3 className="font-bold text-xs text-[#0C0C20]">Metrik Kolaborasi</h3>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 mb-5">
                <div className="bg-gray-50 border border-gray-100 rounded-2xl p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div className="text-[#0C0C20] bg-white border border-gray-200 shadow-2xs p-1.5 rounded-lg">
                      <IconInbox className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-[9px] font-extrabold text-red-600 bg-red-50 px-2 py-0.5 rounded border border-red-100 uppercase tracking-wider">
                      Aktif
                    </span>
                  </div>
                  <div className="text-2xl font-black text-[#0C0C20] mb-0.5 tracking-tight">
                    {pendingIncomingCount}
                  </div>
                  <div className="text-[10px] font-semibold text-gray-500">
                    Undangan Masuk
                  </div>
                </div>

                <div className="bg-gray-50 border border-gray-100 rounded-2xl p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div className="text-gray-500 bg-white border border-gray-200 shadow-2xs p-1.5 rounded-lg">
                      <IconSend className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-[9px] font-extrabold text-gray-500 bg-gray-100 px-2 py-0.5 rounded border border-gray-200 uppercase tracking-wider">
                      Pending
                    </span>
                  </div>
                  <div className="text-2xl font-black text-[#0C0C20] mb-0.5 tracking-tight">
                    {outgoing.length}
                  </div>
                  <div className="text-[10px] font-semibold text-gray-500">
                    Undangan Keluar
                  </div>
                </div>

                <div className="bg-gray-50 border border-gray-100 rounded-2xl p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div className="text-[#10B981] bg-emerald-50 border border-emerald-100 shadow-2xs p-1.5 rounded-lg">
                      <IconUsers className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-[9px] font-extrabold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100 uppercase tracking-wider">
                      {acceptedTotalCount} Tim
                    </span>
                  </div>
                  <div className="text-2xl font-black text-[#0C0C20] mb-0.5 tracking-tight">
                    {acceptedTotalCount}
                  </div>
                  <div className="text-[10px] font-semibold text-gray-500">
                    Proyek Berjalan
                  </div>
                </div>

                <div className="bg-gray-50 border border-gray-100 rounded-2xl p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div className="text-[#D89201] bg-[#FEDC8A] border border-amber-200 shadow-2xs p-1.5 rounded-lg">
                      <IconStar className="w-3.5 h-3.5 fill-[#D89201]" />
                    </div>
                    <span className="text-[9px] font-extrabold text-[#D89201] bg-amber-50 px-2 py-0.5 rounded border border-amber-200 uppercase tracking-wider">
                      Top 5%
                    </span>
                  </div>
                  <div className="text-2xl font-black text-[#0C0C20] mb-0.5 tracking-tight">
                    {Number(reputationScore).toFixed(1)}
                  </div>
                  <div className="text-[10px] font-semibold text-gray-500">
                    Reputasi Rekan
                  </div>
                </div>
              </div>

              <div className="p-3 bg-[#E6F9F0] border border-[#A7F3D0] rounded-xl text-[11px] text-emerald-900 leading-relaxed flex gap-2 items-start">
                <IconShield className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                <p>
                  Skor reputasi dihitung berdasarkan evaluasi ulasan sejawat murni tanpa bias relasi.
                </p>
              </div>
            </aside>

            {/* Rapor Kolaborasi CTA */}
            <article className="bg-[#FEDC8A] rounded-[24px] p-6 text-[#0C0C20] shadow-sm relative overflow-hidden border border-amber-200/60">
              <div className="w-10 h-10 bg-[#0C0C20] rounded-xl flex items-center justify-center text-[#D89201] mb-4 shadow-sm">
                <IconDocument className="w-5 h-5" />
              </div>
              <h3 className="font-extrabold text-sm mb-1.5 text-[#0C0C20]">
                Lomba Selesai? Isi Rapor Kolaborasi
              </h3>
              <p className="text-xs text-[#0C0C20]/80 font-medium mb-5 leading-relaxed">
                Bantu bangun ekosistem mahasiswa bebas free-rider dengan ulasan sejawat yang obyektif dan transparan.
              </p>
              <button
                type="button"
                onClick={() => setIsReviewModalOpen(true)}
                className="w-full bg-[#0C0C20] text-white font-bold py-3 rounded-xl hover:bg-gray-800 transition-colors text-xs flex justify-center items-center gap-2 cursor-pointer shadow-sm"
              >
                Buka Form Rapor <IconArrowRight className="w-3.5 h-3.5" />
              </button>
            </article>

            {/* Etika Kolaborasi */}
            <div className="bg-white rounded-[24px] p-5 shadow-sm border border-gray-100 flex items-center justify-between hover:border-gray-200 transition-all cursor-pointer">
              <div className="flex items-center gap-3">
                <div className="text-[#D89201] bg-amber-50 p-2 rounded-xl border border-amber-100">
                  <IconHandshake className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-bold text-xs text-[#0C0C20]">Etika Kolaborasi</div>
                  <div className="text-[10px] text-gray-500 mt-0.5">
                    Pakta Integritas Podium 2026
                  </div>
                </div>
              </div>
              <IconChevronRight className="w-4 h-4 text-gray-400" />
            </div>
          </div>
        </div>
      </main>

      {/* Modal Form Rapor Kolaborasi (US-07) */}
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
                className="text-gray-400 hover:text-[#0C0C20] text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmitReview} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#0C0C20] mb-1.5">
                  Pilih Rekan Setim
                </label>
                <select
                  value={selectedTeammateId}
                  onChange={(e) => setSelectedTeammateId(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-xs text-[#0C0C20] focus:outline-none focus:border-[#D89201]"
                >
                  {teammates.length > 0 ? (
                    teammates.map((t) => (
                      <option
                        key={t.invitationId}
                        value={String(t.teammate?.id)}
                      >
                        {t.teammate?.name} — {t.competition?.title}
                      </option>
                    ))
                  ) : (
                    <option value="2">
                      Sarah Putri Wijaya — GEMASTIK XVII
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
                  placeholder="Tuliskan evaluasi jujur mengenai kontribusi rekan setim..."
                  className="w-full rounded-xl border border-gray-200 p-3 text-xs text-[#0C0C20] focus:outline-none focus:border-[#D89201]"
                />
              </div>

              {reviewStatusMsg && (
                <p className="text-xs font-semibold text-[#D89201]">
                  {reviewStatusMsg}
                </p>
              )}

              <div className="flex justify-end gap-2 pt-2">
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
                  {isSubmittingReview ? "Menyimpan..." : "Simpan Rapor"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 text-xs text-gray-400 text-center sm:text-left border-t border-gray-200/50 mt-12">
        © 2026 SobatPodium. Platform Agregator Kompetisi Mahasiswa Indonesia
      </footer>
    </div>
  );
}

/* =========================================
   INLINE SVG COMPONENTS 
   ========================================= */
const IconUsers = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
);
const IconChevronRight = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><polyline points="9 18 15 12 9 6"></polyline></svg>
);
const IconChevronDown = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><polyline points="6 9 12 15 18 9"></polyline></svg>
);
const IconShield = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>
);
const IconArrowRight = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
);
const IconInbox = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><polyline points="22 12 16 12 14 15 10 15 8 12 2 12"></polyline><path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"></path></svg>
);
const IconSend = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
);
const IconClipboard = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"></path><rect x="8" y="2" width="8" height="4" rx="1" ry="1"></rect></svg>
);
const IconAcademic = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M22 10v6M2 10l10-5 10 5-10 5z"></path><path d="M6 12v5c3 3 9 3 12 0v-5"></path></svg>
);
const IconStar = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
);
const IconTrophy = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M8 21h8M12 17v4M7 4h10M5 4v5c0 3.87 3.13 7 7 7s7-3.13 7-7V4M3 4h2v5H3zM19 4h2v5h-2z"></path></svg>
);
const IconFlame = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"></path></svg>
);
const IconPalette = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><circle cx="13.5" cy="5.5" r="1.5"></circle><circle cx="8.5" cy="8.5" r="1.5"></circle><circle cx="8.5" cy="14.5" r="1.5"></circle><circle cx="13.5" cy="17.5" r="1.5"></circle><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"></path></svg>
);
const IconUserCheck = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="8.5" cy="7" r="4"></circle><polyline points="17 11 19 13 23 9"></polyline></svg>
);
const IconCheckCircle = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
);
const IconTrendingUp = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline><polyline points="17 6 23 6 23 12"></polyline></svg>
);
const IconAlertTriangle = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
);
const IconChart = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line></svg>
);
const IconDocument = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
);
const IconHandshake = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M2 12a10 10 0 1 0 20 0 10 10 0 0 0-20 0z"></path><path d="M16.5 8.5L8 17"></path><path d="M7.5 11.5L12 16"></path><path d="M11 7l5 5"></path></svg>
);
