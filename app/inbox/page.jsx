"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import ReviewModal, { teammateKey } from "@/components/modals/ReviewModal";
import {
  formatDate,
  formatRating,
  invitationsApi,
  profilApi,
  reviewsApi,
} from "@/lib/api";
import { useAuth } from "@/lib/useAuth";

const FALLBACK_AVATAR = "https://i.pravatar.cc/100?img=5";

const STATUS_LABELS = {
  pending: "Menunggu",
  accepted: "Diterima",
  rejected: "Ditolak",
};

const STATUS_FILTERS = [
  { value: "", label: "Semua Status" },
  { value: "pending", label: "Menunggu" },
  { value: "accepted", label: "Diterima" },
  { value: "rejected", label: "Ditolak" },
];

function computeDaysLeft(deadline) {
  if (!deadline) return 0;
  const diff = new Date(deadline).getTime() - Date.now();
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
}

export default function InboxPage() {
  const { ready } = useAuth();

  const [isAvailable, setIsAvailable] = useState(false);
  const [availabilityLocked, setAvailabilityLocked] = useState(false);
  const [availabilityMsg, setAvailabilityMsg] = useState("");
  const [activeTab, setActiveTab] = useState("masuk");
  const [statusFilter, setStatusFilter] = useState("");
  const [incoming, setIncoming] = useState([]);
  const [outgoing, setOutgoing] = useState([]);
  const [summary, setSummary] = useState({
    pendingIncomingCount: 0,
    pendingOutgoingCount: 0,
    acceptedCount: 0,
    activeAcceptedCount: 0,
  });
  const [inboxStatus, setInboxStatus] = useState("loading");
  const [inboxError, setInboxError] = useState("");
  const [actionMsg, setActionMsg] = useState("");
  const [busyId, setBusyId] = useState(null);
  const [teammates, setTeammates] = useState([]);
  const [reputationScore, setReputationScore] = useState(0);

  // Modal Form Rapor Kolaborasi (US-07)
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [reviewInitialKey, setReviewInitialKey] = useState(null);

  // Modal Etika Kolaborasi
  const [isEthicsModalOpen, setIsEthicsModalOpen] = useState(false);

  const loadProfile = useCallback(() => {
    return profilApi
      .getMyProfile()
      .then((profile) => {
        setIsAvailable(Boolean(profile?.openToCollaborate));
        setAvailabilityLocked(Boolean(profile?.availabilityLocked));
        setReputationScore(Number(profile?.reputationScore || 0));
      })
      .catch(() => {});
  }, []);

  const loadInbox = useCallback((status) => {
    return invitationsApi
      .getInbox(status || undefined)
      .then((res) => {
        setIncoming(Array.isArray(res?.incoming) ? res.incoming : []);
        setOutgoing(Array.isArray(res?.outgoing) ? res.outgoing : []);
        if (res?.summary) {
          setSummary({
            pendingIncomingCount: res.summary.pendingIncomingCount ?? 0,
            pendingOutgoingCount: res.summary.pendingOutgoingCount ?? 0,
            acceptedCount: res.summary.acceptedCount ?? 0,
            activeAcceptedCount:
              res.summary.activeAcceptedCount ??
              res.summary.acceptedCount ??
              0,
          });
        }
        setInboxStatus("loaded");
      })
      .catch((err) => {
        setInboxError(err?.message || "Gagal memuat inbox.");
        setInboxStatus("error");
      });
  }, []);

  const loadTeammates = useCallback(() => {
    return reviewsApi
      .getTeammates()
      .then((list) => setTeammates(Array.isArray(list) ? list : []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!ready) return;
    loadProfile();
    loadTeammates();
  }, [ready, loadProfile, loadTeammates]);

  useEffect(() => {
    if (ready) loadInbox(statusFilter);
  }, [ready, statusFilter, loadInbox]);

  const handleToggleAvailability = async () => {
    if (availabilityLocked) return;
    const nextState = !isAvailable;
    setIsAvailable(nextState);
    setAvailabilityMsg("");
    try {
      await profilApi.toggleAvailability(nextState);
    } catch (err) {
      setIsAvailable(!nextState);
      setAvailabilityMsg(err?.message || "Gagal mengubah status.");
    }
  };

  const handleRespondInvitation = async (invitationId, status) => {
    setBusyId(invitationId);
    setActionMsg("");
    try {
      const res = await invitationsApi.respondInvitation(invitationId, status);
      const parts = [
        res?.message ||
          (status === "accepted" ? "Undangan diterima." : "Undangan ditolak."),
      ];
      if (status === "accepted") {
        if (res?.autoRejectedInvitationsCount > 0) {
          parts.push(
            `${res.autoRejectedInvitationsCount} undangan masuk lain untuk lomba ini otomatis ditolak.`
          );
        }
        if (res?.cancelledOutgoingInvitationsCount > 0) {
          parts.push(
            `${res.cancelledOutgoingInvitationsCount} undangan keluar untuk lomba ini otomatis dibatalkan.`
          );
        }
      }
      setActionMsg(parts.join(" "));
      await Promise.all([
        loadInbox(statusFilter),
        loadProfile(),
        loadTeammates(),
      ]);
    } catch (err) {
      setActionMsg(err?.message || "Gagal merespon undangan.");
      await loadInbox(statusFilter);
    } finally {
      setBusyId(null);
    }
  };

  const handleCancelOutgoing = async (invitationId) => {
    setBusyId(invitationId);
    setActionMsg("");
    try {
      await invitationsApi.cancelInvitation(invitationId);
      setActionMsg("Undangan berhasil dibatalkan.");
      await loadInbox(statusFilter);
    } catch (err) {
      setActionMsg(err?.message || "Gagal membatalkan undangan.");
      await loadInbox(statusFilter);
    } finally {
      setBusyId(null);
    }
  };

  const handleOpenReviewForTeammate = (item) => {
    setReviewInitialKey(item ? teammateKey(item) : null);
    setIsReviewModalOpen(true);
  };

  const pendingIncomingCount = summary.pendingIncomingCount;
  const pendingReviewList = teammates.filter((t) => t.canReview);
  const activeProjectsCount = summary.activeAcceptedCount;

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
            {/* Hero Banner Card */}
            <section className="bg-[#0C0C20] rounded-[28px] p-6 sm:p-8 text-white relative overflow-clip shadow-sm flex flex-col justify-between">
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

              {/* Status Toggle */}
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
                      {availabilityLocked
                        ? "🔒 Terkunci otomatis selama kamu berada di tim lomba aktif (FR-4)"
                        : "Aktifkan agar profil kamu dapat ditemukan rekan lain"}
                    </div>
                    {availabilityMsg && (
                      <div className="text-[11px] text-red-300 mt-0.5">{availabilityMsg}</div>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleToggleAvailability}
                  disabled={availabilityLocked}
                  aria-disabled={availabilityLocked}
                  title={
                    availabilityLocked
                      ? "Terkunci selama berada di tim lomba aktif"
                      : "Ubah status ketersediaan"
                  }
                  className={`w-11 h-6 rounded-full transition-colors relative flex items-center shrink-0 ${
                    availabilityLocked ? "opacity-50 cursor-not-allowed " : "cursor-pointer "
                  }${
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

            {/* Tabs Navigation & Filter */}
            <div className="bg-white rounded-[24px] p-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2 shadow-sm border border-gray-100">
              <div className="flex flex-wrap sm:flex-nowrap gap-1.5 overflow-x-auto">
                <button
                  type="button"
                  onClick={() => setActiveTab("masuk")}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs whitespace-nowrap transition cursor-pointer ${
                    activeTab === "masuk"
                      ? "bg-[#0C0C20] text-white font-bold shadow-xs"
                      : "text-gray-600 font-semibold hover:bg-gray-50"
                  }`}
                >
                  <IconInbox className="w-3.5 h-3.5" /> Undangan Masuk ({incoming.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("terkirim")}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs whitespace-nowrap transition cursor-pointer ${
                    activeTab === "terkirim"
                      ? "bg-[#0C0C20] text-white font-bold shadow-xs"
                      : "text-gray-600 font-semibold hover:bg-gray-50"
                  }`}
                >
                  <IconSend className="w-3.5 h-3.5" /> Undangan Terkirim ({outgoing.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("rapor")}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs whitespace-nowrap transition cursor-pointer ${
                    activeTab === "rapor"
                      ? "bg-[#0C0C20] text-white font-bold shadow-xs"
                      : "text-gray-500 font-semibold hover:bg-gray-50"
                  }`}
                >
                  <IconClipboard className="w-3.5 h-3.5" /> Menunggu Rapor ({pendingReviewList.length})
                </button>
              </div>
              <label className="px-3 py-1.5 sm:py-0 text-xs font-medium text-gray-500 flex items-center gap-1 relative shrink-0 whitespace-nowrap">
                Status:{" "}
                <select
                  value={statusFilter}
                  onChange={(e) => {
                    setInboxStatus("loading");
                    setStatusFilter(e.target.value);
                  }}
                  className="text-[#0C0C20] font-bold cursor-pointer bg-transparent appearance-none pr-4 focus:outline-none"
                >
                  {STATUS_FILTERS.map((f) => (
                    <option key={f.value} value={f.value}>
                      {f.label}
                    </option>
                  ))}
                </select>
                <IconChevronDown className="w-3 h-3 absolute right-3 pointer-events-none" />
              </label>
            </div>

            {actionMsg && (
              <div className="rounded-2xl border border-[#D89201]/40 bg-[#FFFBEB] px-4 py-3 text-xs font-semibold text-[#0C0C20] flex items-center justify-between gap-3">
                <span>{actionMsg}</span>
                <button
                  type="button"
                  onClick={() => setActionMsg("")}
                  className="text-gray-400 hover:text-[#0C0C20] cursor-pointer shrink-0"
                >
                  ✕
                </button>
              </div>
            )}

            {inboxStatus === "loading" && (
              <div className="flex flex-col gap-4">
                {Array.from({ length: 2 }).map((_, i) => (
                  <div
                    key={i}
                    className="bg-white rounded-[24px] h-40 border border-gray-100 shadow-sm animate-pulse"
                  />
                ))}
              </div>
            )}

            {inboxStatus === "error" && (
              <div className="bg-white rounded-[24px] p-6 border border-red-100 text-xs text-red-600 flex items-center justify-between gap-3">
                <span>⚠️ {inboxError}</span>
                <button
                  type="button"
                  onClick={() => loadInbox(statusFilter)}
                  className="font-bold underline cursor-pointer"
                >
                  Coba Lagi
                </button>
              </div>
            )}

            {/* TAB 1: UNDANGAN MASUK */}
            {inboxStatus === "loaded" && activeTab === "masuk" && (
              <div className="flex flex-col gap-4">
                {incoming.length === 0 && (
                  <div className="bg-white rounded-[24px] p-10 text-center border border-gray-100 shadow-sm">
                    <p className="text-sm font-bold text-gray-700">
                      Belum ada undangan masuk{statusFilter ? " dengan status ini" : ""}.
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      Pastikan status Open to Collaborate aktif agar ketua tim lain bisa mengundangmu.
                    </p>
                  </div>
                )}
                {incoming.map((inv) => {
                  const daysLeft = computeDaysLeft(inv.competition?.deadline);
                  const isExpired = Boolean(inv.competition?.isExpired);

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
                              Dikonfirmasi {formatDate(inv.respondedAt)}
                            </div>
                          </div>

                          <div className="flex items-center justify-between mb-5">
                            <div className="flex items-center gap-3">
                              <img
                                src={inv.sender?.avatarUrl || FALLBACK_AVATAR}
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

                          {isExpired ? (
                            <div className="bg-gray-50 border border-gray-200 p-3.5 rounded-xl text-xs text-gray-600 flex gap-3 mb-5 items-center justify-between">
                              <span>
                                <strong>Lomba Selesai:</strong> Periode kompetisi telah berakhir. Kamu bisa menilai rekan setim melalui Rapor Kolaborasi.
                              </span>
                              <button
                                type="button"
                                onClick={() => setActiveTab("rapor")}
                                className="text-[#D89201] font-bold hover:underline shrink-0 cursor-pointer"
                              >
                                Cek Rapor →
                              </button>
                            </div>
                          ) : (
                            <div className="bg-amber-50 border border-amber-100 p-3.5 rounded-xl text-xs text-gray-700 flex gap-3 mb-5 items-start">
                              <IconAlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                              <p className="leading-relaxed">
                                <strong className="text-amber-800">
                                  Protokol Komitmen:
                                </strong>{" "}
                                Status &ldquo;Tersedia&rdquo; otomatis dinonaktifkan untuk mencegah spam undangan baru saat kamu berada dalam tim aktif hingga perlombaan selesai.
                              </p>
                            </div>
                          )}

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
                        className="bg-white rounded-[24px] p-5 border border-gray-200 text-gray-500 text-xs flex flex-wrap items-center justify-between gap-2"
                      >
                        <span>
                          Undangan dari <strong>{inv.sender?.name}</strong> untuk{" "}
                          <strong>{inv.competition?.title}</strong> telah ditolak.
                        </span>
                        <div className="flex items-center gap-2">
                          {inv.respondedAt && (
                            <span className="text-[10px] text-gray-400">
                              {formatDate(inv.respondedAt)}
                            </span>
                          )}
                          <span className="px-2.5 py-1 rounded-full bg-gray-100 text-gray-600 font-semibold text-[10px]">
                            Ditolak
                          </span>
                        </div>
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
                            src={inv.sender?.avatarUrl || FALLBACK_AVATAR}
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
                                <IconAcademic className="w-3 h-3" /> {inv.sender?.faculty}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="bg-gray-50 px-3 py-1.5 rounded-xl border border-gray-100 text-xs font-bold flex items-center gap-1">
                          <IconStar className="w-3.5 h-3.5 text-[#D89201] fill-[#D89201]" />{" "}
                          {formatRating(inv.sender?.reputationScore)}{" "}
                          <span className="text-gray-400 text-[10px] font-medium ml-1 hidden sm:inline">
                            (Terverifikasi)
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2 mb-4">
                        <span className="bg-gray-50 border border-gray-200 text-gray-700 text-[10px] sm:text-xs font-bold px-3 py-1.5 rounded-full flex items-center gap-1.5">
                          <IconTrophy className="w-3 h-3" /> {inv.competition?.title}
                        </span>
                        <span
                          className={`text-[10px] sm:text-xs font-bold px-3 py-1.5 rounded-full flex items-center gap-1.5 border ${
                            isExpired
                              ? "bg-gray-100 border-gray-200 text-gray-500"
                              : "bg-[#FEE2E2] border-red-200 text-[#DC2626]"
                          }`}
                        >
                          <IconFlame className="w-3 h-3" />{" "}
                          {isExpired ? "Lomba Ditutup" : `Sisa ${daysLeft} Hari`}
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
                          onClick={() => handleRespondInvitation(inv.id, "rejected")}
                          disabled={busyId === inv.id}
                          className="px-5 py-2.5 rounded-xl text-xs font-bold text-gray-600 border border-gray-200 hover:bg-gray-50 transition cursor-pointer disabled:opacity-60"
                        >
                          Tolak Sopan
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRespondInvitation(inv.id, "accepted")}
                          disabled={busyId === inv.id || isExpired}
                          title={isExpired ? "Pendaftaran lomba sudah ditutup" : undefined}
                          className="px-5 py-2.5 rounded-xl text-xs font-bold bg-[#D89201] text-[#0C0C20] hover:bg-[#FEC008] transition flex items-center gap-2 cursor-pointer shadow-2xs disabled:opacity-50 disabled:cursor-not-allowed"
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
            {inboxStatus === "loaded" && activeTab === "terkirim" && (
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
                      <div className="flex items-start justify-between mb-3 gap-2">
                        <div className="flex items-center gap-3">
                          <img
                            src={inv.receiver?.avatarUrl || FALLBACK_AVATAR}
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
                        <div className="flex flex-col items-end gap-1">
                          <span
                            className={`text-[10px] font-bold px-3 py-1 rounded-full uppercase ${
                              inv.status === "accepted"
                                ? "bg-emerald-50 text-emerald-600 border border-emerald-200"
                                : inv.status === "rejected"
                                ? "bg-red-50 text-red-600 border border-red-200"
                                : "bg-amber-50 text-amber-700 border border-amber-200"
                            }`}
                          >
                            {STATUS_LABELS[inv.status] || inv.status}
                          </span>
                          {inv.respondedAt && (
                            <span className="text-[10px] text-gray-400">
                              {formatDate(inv.respondedAt)}
                            </span>
                          )}
                        </div>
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
                            disabled={busyId === inv.id}
                            className="px-4 py-2 rounded-xl text-xs font-bold text-red-600 border border-red-200 hover:bg-red-50 transition cursor-pointer disabled:opacity-60"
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
                      key={teammateKey(item)}
                      className="bg-white rounded-[24px] p-5 sm:p-6 border border-gray-100 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={item.teammate?.avatarUrl || FALLBACK_AVATAR}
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
                            {!item.competition?.isCompleted &&
                              ` • Dibuka setelah ${formatDate(item.competition?.deadline)}`}
                          </p>
                        </div>
                      </div>
                      {item.alreadyReviewed ? (
                        <span className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-50 text-emerald-600 border border-emerald-200 shrink-0">
                          ✓ Sudah Dinilai
                        </span>
                      ) : item.canReview ? (
                        <button
                          type="button"
                          onClick={() => handleOpenReviewForTeammate(item)}
                          className="px-5 py-2.5 rounded-xl text-xs font-bold bg-[#0C0C20] text-white hover:bg-[#D89201] hover:text-[#0C0C20] transition cursor-pointer shrink-0"
                        >
                          Isi Rapor Kolaborasi ★
                        </button>
                      ) : (
                        <span className="px-4 py-2 rounded-xl text-xs font-bold bg-gray-100 text-gray-500 border border-gray-200 shrink-0">
                          Lomba Masih Berjalan
                        </span>
                      )}
                    </div>
                  ))
                ) : (
                  <div className="bg-white rounded-[24px] p-6 border border-gray-100 shadow-sm">
                    <h3 className="font-extrabold text-sm text-[#0C0C20]">
                      Belum ada rekan setim
                    </h3>
                    <p className="text-xs text-gray-500 mt-1">
                      Rekan akan muncul di sini setelah kamu tergabung dalam tim lomba. Rapor Kolaborasi bisa diisi setelah deadline lomba lewat.
                    </p>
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
                    <span className="text-[9px] font-extrabold text-red-600 bg-red-50 px-2 py-0.5 rounded border border-red-100 uppercase tracking-wider whitespace-nowrap">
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
                    <span className="text-[9px] font-extrabold text-gray-500 bg-gray-100 px-2 py-0.5 rounded border border-gray-200 uppercase tracking-wider whitespace-nowrap">
                      Pending
                    </span>
                  </div>
                  <div className="text-2xl font-black text-[#0C0C20] mb-0.5 tracking-tight">
                    {summary.pendingOutgoingCount}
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
                    <span className="text-[9px] font-extrabold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100 uppercase tracking-wider whitespace-nowrap">
                      {activeProjectsCount} Tim
                    </span>
                  </div>
                  <div className="text-2xl font-black text-[#0C0C20] mb-0.5 tracking-tight">
                    {activeProjectsCount}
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
                    <span className="text-[9px] font-extrabold text-[#D89201] bg-amber-50 px-2 py-0.5 rounded border border-amber-200 uppercase tracking-wider whitespace-nowrap">
                      Rata-rata
                    </span>
                  </div>
                  <div className="text-2xl font-black text-[#0C0C20] mb-0.5 tracking-tight">
                    {formatRating(reputationScore)}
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
                onClick={() => handleOpenReviewForTeammate(null)}
                className="w-full bg-[#0C0C20] text-white font-bold py-3 rounded-xl hover:bg-gray-800 transition-colors text-xs flex justify-center items-center gap-2 cursor-pointer shadow-sm"
              >
                Buka Form Rapor <IconArrowRight className="w-3.5 h-3.5" />
              </button>
            </article>

            {/* Etika Kolaborasi */}
            <div
              onClick={() => setIsEthicsModalOpen(true)}
              className="bg-white rounded-[24px] p-5 shadow-sm border border-gray-100 flex items-center justify-between hover:border-gray-200 transition-all cursor-pointer"
            >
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
      <ReviewModal
        open={isReviewModalOpen}
        teammates={teammates}
        initialKey={reviewInitialKey}
        onClose={() => setIsReviewModalOpen(false)}
        onSubmitted={(res) => {
          loadTeammates();
          if (res?.newReputationScore === undefined) return;
          setActionMsg(res.message || "Rapor Kolaborasi berhasil disimpan.");
        }}
      />

      {/* Modal Etika Kolaborasi */}
      {isEthicsModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setIsEthicsModalOpen(false)}
        >
          <div
            className="bg-white rounded-[28px] max-w-lg w-full p-6 sm:p-7 shadow-xl border border-gray-100"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 mb-4">
              <div className="flex items-center gap-3">
                <div className="text-[#D89201] bg-amber-50 p-2.5 rounded-xl border border-amber-100">
                  <IconHandshake className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-[#0C0C20]">
                    Etika Kolaborasi
                  </h3>
                  <p className="text-xs text-gray-500">
                    Pakta Integritas Podium 2026
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsEthicsModalOpen(false)}
                className="text-gray-400 hover:text-[#0C0C20] cursor-pointer text-lg leading-none"
              >
                ✕
              </button>
            </div>

            <ul className="space-y-3 text-xs text-gray-700 leading-relaxed mb-6">
              <li className="bg-gray-50 border border-gray-100 rounded-xl p-3">
                <strong className="text-[#0C0C20]">1. Komitmen Tim Aktif:</strong> Saat menerima undangan, kamu berkomitmen menyelesaikan lomba dan status <em>Open to Collaborate</em> otomatis dinonaktifkan agar tidak terjadi tumpang tindih tim.
              </li>
              <li className="bg-gray-50 border border-gray-100 rounded-xl p-3">
                <strong className="text-[#0C0C20]">2. Transparansi &amp; Profesionalitas:</strong> Tolak undangan secara sopan melalui sistem jika belum cocok, tanpa <em>ghosting</em>.
              </li>
              <li className="bg-gray-50 border border-gray-100 rounded-xl p-3">
                <strong className="text-[#0C0C20]">3. Anti Free-Rider:</strong> Setiap anggota wajib berkontribusi sesuai peran yang disepakati. Reputasi dinilai secara objektif melalui Rapor Kolaborasi setelah lomba selesai.
              </li>
            </ul>

            <button
              type="button"
              onClick={() => setIsEthicsModalOpen(false)}
              className="w-full bg-[#0C0C20] text-white font-bold py-3 rounded-xl hover:bg-gray-800 transition-colors text-xs cursor-pointer"
            >
              Saya Mengerti
            </button>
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

/* ============================================================================
 * ICONS
 * ============================================================================ */

function IconShield({ className = "w-4 h-4" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  );
}

function IconArrowRight({ className = "w-4 h-4" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12h14" />
      <path d="m12 5 7 7-7 7" />
    </svg>
  );
}

function IconInbox({ className = "w-4 h-4" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="22 12 16 12 14 15 10 15 8 12 2 12" />
      <path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
    </svg>
  );
}

function IconSend({ className = "w-4 h-4" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m22 2-7 20-4-9-9-4Z" />
      <path d="M22 2 11 13" />
    </svg>
  );
}

function IconClipboard({ className = "w-4 h-4" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect width="8" height="4" x="8" y="2" rx="1" ry="1" />
      <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
    </svg>
  );
}

function IconChevronDown({ className = "w-4 h-4" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

function IconChevronRight({ className = "w-4 h-4" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m9 18 6-6-6-6" />
    </svg>
  );
}

function IconCheckCircle({ className = "w-4 h-4" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

function IconTrendingUp({ className = "w-4 h-4" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
      <polyline points="16 7 22 7 22 13" />
    </svg>
  );
}

function IconAlertTriangle({ className = "w-4 h-4" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
      <path d="M12 9v4" />
      <path d="M12 17h.01" />
    </svg>
  );
}

function IconAcademic({ className = "w-4 h-4" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
      <path d="M6 12v5c3 3 9 3 12 0v-5" />
    </svg>
  );
}

function IconStar({ className = "w-4 h-4" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  );
}

function IconTrophy({ className = "w-4 h-4" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
      <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
      <path d="M4 22h16" />
      <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
      <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
      <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
    </svg>
  );
}

function IconFlame({ className = "w-4 h-4" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
    </svg>
  );
}

function IconPalette({ className = "w-4 h-4" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="13.5" cy="6.5" r=".5" fill="currentColor" />
      <circle cx="17.5" cy="10.5" r=".5" fill="currentColor" />
      <circle cx="8.5" cy="7.5" r=".5" fill="currentColor" />
      <circle cx="6.5" cy="12.5" r=".5" fill="currentColor" />
      <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z" />
    </svg>
  );
}

function IconUserCheck({ className = "w-4 h-4" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <polyline points="16 11 18 13 22 9" />
    </svg>
  );
}

function IconChart({ className = "w-4 h-4" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 3v18h18" />
      <path d="M18 17V9" />
      <path d="M13 17V5" />
      <path d="M8 17v-3" />
    </svg>
  );
}

function IconUsers({ className = "w-4 h-4" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}

function IconDocument({ className = "w-4 h-4" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" x2="8" y1="13" y2="13" />
      <line x1="16" x2="8" y1="17" y2="17" />
      <line x1="10" x2="8" y1="9" y2="9" />
    </svg>
  );
}

function IconHandshake({ className = "w-4 h-4" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m11 17 2 2a1 1 0 1 0 3-3" />
      <path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4" />
      <path d="m21 3 1 11h-2" />
      <path d="M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3" />
      <path d="M3 4h8" />
    </svg>
  );
}