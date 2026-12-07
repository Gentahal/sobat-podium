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
        if (res?.summary) setSummary(res.summary);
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
    if (availabilityLocked) {
      setAvailabilityMsg(
        "Status terkunci selama kamu tergabung di tim lomba yang masih aktif."
      );
      return;
    }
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
      setActionMsg(
        res?.message ||
          (status === "accepted" ? "Undangan diterima." : "Undangan ditolak.")
      );
      await Promise.all([loadInbox(statusFilter), loadProfile()]);
    } catch (err) {
      setActionMsg(err?.message || "Gagal merespon undangan.");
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
  const acceptedTotalCount = summary.acceptedCount;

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
            <section className="bg-[#0C0C20] rounded-[28px] p-6 sm:p-8 text-white relative overflow-clip shadow-sm flex flex-col justify-between">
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
                  aria-disabled={availabilityLocked}
                  className={`w-11 h-6 rounded-full transition-colors relative flex items-center ${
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
                  <IconClipboard className="w-4 h-4" /> Menunggu Rapor ({pendingReviewList.length})
                </button>
              </div>
              <label className="pr-4 text-xs font-medium text-gray-500 hidden md:flex items-center gap-1 relative">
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
                <IconChevronDown className="w-3 h-3 absolute right-4 pointer-events-none" />
              </label>
            </div>

            {actionMsg && (
              <div className="rounded-2xl border border-[#D89201]/40 bg-[#FFFBEB] px-4 py-3 text-xs font-semibold text-[#0C0C20] flex items-center justify-between gap-3">
                <span>{actionMsg}</span>
                <button
                  type="button"
                  onClick={() => setActionMsg("")}
                  className="text-gray-400 hover:text-[#0C0C20] cursor-pointer"
                >
                  ✕
                </button>
              </div>
            )}

            {inboxStatus === "loading" && (
              <div className="flex flex-col gap-4">
                {Array.from({ length: 2 }).map((_, i) => (
                  <div key={i} className="bg-white rounded-[24px] h-40 border border-gray-100 shadow-sm animate-pulse" />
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
                                src={
                                  inv.sender?.avatarUrl ||
                                  FALLBACK_AVATAR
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
                              FALLBACK_AVATAR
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
                          {formatRating(inv.sender?.reputationScore)}{" "}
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
                          <IconFlame className="w-3 h-3" />{" "}
                          {inv.competition?.isExpired ? "Lomba Ditutup" : `Sisa ${daysLeft} Hari`}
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
                          disabled={busyId === inv.id}
                          className="px-5 py-2.5 rounded-xl text-xs font-bold text-gray-600 border border-gray-200 hover:bg-gray-50 transition cursor-pointer disabled:opacity-60"
                        >
                          Tolak Sopan
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleRespondInvitation(inv.id, "accepted")
                          }
                          disabled={busyId === inv.id}
                          className="px-5 py-2.5 rounded-xl text-xs font-bold bg-[#D89201] text-[#0C0C20] hover:bg-[#FEC008] transition flex items-center gap-2 cursor-pointer shadow-2xs disabled:opacity-60"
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
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={
                              inv.receiver?.avatarUrl ||
                              FALLBACK_AVATAR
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
                          {STATUS_LABELS[inv.status] || inv.status}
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
                            disabled={busyId === inv.id}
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
                      Rekan akan muncul di sini setelah kamu tergabung dalam tim lomba. Rapor
                      Kolaborasi bisa diisi setelah deadline lomba lewat.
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
                      Skor Rata-rata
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
