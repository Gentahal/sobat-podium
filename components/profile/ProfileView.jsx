"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Check,
  ExternalLink,
  Globe,
  Handshake,
  Lock,
  MessageSquareText,
  RefreshCw,
  Star,
  Trophy,
} from "lucide-react";
import {
  BehanceIcon,
  GitHubIcon,
  LinkedInIcon,
} from "@/components/icons/AuthIcons";
import Navbar from "@/components/layout/Navbar";
import InviteModal from "@/components/modals/InviteModal";
import ReviewModal, { teammateKey } from "@/components/modals/ReviewModal";
import ProfileCard, {
  FALLBACK_AVATAR,
  computeCompleteness,
} from "@/components/profile/ProfileCard";
import {
  authApi,
  formatDate,
  formatRating,
  isAuthenticated,
  profilApi,
  redirectToLogin,
  reviewsApi,
} from "@/lib/api";
import { useAuth } from "@/lib/useAuth";

const PORTFOLIO_META = {
  behance: { icon: BehanceIcon, title: "Behance Case Studies" },
  github: { icon: GitHubIcon, title: "GitHub Repository" },
  linkedin: { icon: LinkedInIcon, title: "LinkedIn Profil Resmi" },
  website: { icon: Globe, title: "Website / Portofolio" },
};

export default function ProfileView({ userId }) {
  const router = useRouter();
  const { ready } = useAuth({ required: !userId });
  const requestIdRef = useRef(0);

  const [profile, setProfile] = useState(null);
  const [status, setStatus] = useState("loading");
  const [errorMessage, setErrorMessage] = useState("");
  const [reviewData, setReviewData] = useState({ summary: null, reviews: [] });
  const [reviewError, setReviewError] = useState("");
  const [reviewableTeammates, setReviewableTeammates] = useState([]);
  const [availabilityMsg, setAvailabilityMsg] = useState("");
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [isInviteSent, setIsInviteSent] = useState(false);
  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [failedAvatarUrl, setFailedAvatarUrl] = useState(null);

  const load = useCallback(() => {
    const currentId = ++requestIdRef.current;
    const request = userId
      ? profilApi.getProfile(userId)
      : profilApi.getMyProfile();

    return request
      .then((data) => {
        if (currentId !== requestIdRef.current) return;
        setProfile(data);
        setStatus("loaded");
        setErrorMessage("");
        setReviewError("");

        reviewsApi
          .getByUser(data.id)
          .then((res) => {
            if (currentId !== requestIdRef.current || !res) return;
            setReviewData({
              summary: res.summary,
              reviews: res.reviews || [],
            });
          })
          .catch(() => {
            if (currentId !== requestIdRef.current) return;
            setReviewError("Gagal memuat ulasan rekan setim.");
          });

        if (userId && !data.isSelf && isAuthenticated()) {
          reviewsApi
            .getTeammates()
            .then((list) => {
              if (currentId !== requestIdRef.current) return;
              const matched = (Array.isArray(list) ? list : []).filter(
                (item) =>
                  String(item?.teammate?.id) === String(data.id) &&
                  Boolean(item?.canReview)
              );
              setReviewableTeammates(matched);
            })
            .catch(() => {
              if (currentId !== requestIdRef.current) return;
              setReviewableTeammates([]);
            });
        } else {
          setReviewableTeammates([]);
        }
      })
      .catch((err) => {
        if (currentId !== requestIdRef.current) return;
        setErrorMessage(
          err?.status === 404
            ? "Profil mahasiswa tidak ditemukan."
            : err?.message || "Gagal memuat data profil."
        );
        setStatus("error");
      });
  }, [userId]);

  useEffect(() => {
    if (ready) load();
  }, [ready, load]);

  const handleRetry = () => {
    setStatus("loading");
    setErrorMessage("");
    load();
  };

  const handleToggleAvailability = async () => {
    if (profile.availabilityLocked) {
      setAvailabilityMsg(
        "Terkunci selama kamu tergabung di tim lomba yang masih aktif (FR-4)."
      );
      return;
    }
    setAvailabilityMsg("");
    try {
      const updated = await profilApi.toggleAvailability(
        !profile.openToCollaborate
      );
      setProfile((prev) => ({
        ...prev,
        openToCollaborate: updated.openToCollaborate,
      }));
    } catch (err) {
      setAvailabilityMsg(err?.message || "Gagal mengubah status.");
    }
  };

  const handleInviteClick = () => {
    if (!isAuthenticated()) {
      redirectToLogin();
      return;
    }
    setIsInviteOpen(true);
  };

  const handleLogout = async (allDevices) => {
    if (
      allDevices &&
      !window.confirm(
        "Keluar dari semua perangkat? Semua sesi aktif akan dicabut."
      )
    ) {
      return;
    }
    setIsLoggingOut(true);
    try {
      if (allDevices) await authApi.logoutAll();
      else await authApi.logout();
    } catch {
      return;
    } finally {
      router.replace("/login");
    }
  };

  if (status !== "loaded" || !profile) {
    return (
      <div className="flex min-h-screen flex-col bg-[#F8F9FA] text-[#0C0C20]">
        <Navbar active={!userId ? "profil" : undefined} />
        <main className="mx-auto w-full max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          {status === "error" ? (
            <div className="mt-10 rounded-3xl border border-[#DC2626]/30 bg-white px-6 py-16 text-center shadow-sm">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#FEE2E2] text-[#DC2626]">
                <AlertCircle className="h-7 w-7" aria-hidden="true" />
              </div>
              <h1 className="mb-2 text-lg font-bold">Gagal Memuat Profil</h1>
              <p className="mb-6 text-sm text-gray-500">{errorMessage}</p>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handleRetry}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#D89201] px-6 py-3 text-sm font-semibold text-[#0C0C20] transition hover:bg-[#FEC008] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D89201]"
                >
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                  Coba Lagi
                </button>
                <Link
                  href={userId ? "/matchmaking" : "/dashboard"}
                  className="rounded-full border border-gray-200 bg-white px-6 py-3 text-sm font-semibold text-[#0C0C20] transition hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D89201]"
                >
                  {userId ? "Kembali ke Matchmaking" : "Kembali ke Dashboard"}
                </Link>
              </div>
            </div>
          ) : (
            <div
              className="mt-10 grid animate-pulse items-start gap-5 md:grid-cols-2 xl:grid-cols-12"
              aria-busy="true"
              aria-label="Memuat profil"
            >
              <div className="h-72 rounded-3xl bg-gray-200 xl:col-span-5" />
              <div className="h-72 rounded-3xl bg-gray-200 xl:col-span-4" />
              <div className="h-72 rounded-3xl bg-gray-200 xl:col-span-3" />
              <div className="h-56 rounded-3xl bg-gray-200 md:col-span-2 xl:col-span-12" />
            </div>
          )}
        </main>
      </div>
    );
  }

  const isSelf = Boolean(profile.isSelf);
  const skills = profile.skills || [];
  const completeness = computeCompleteness(profile);
  const summary = reviewData.summary;
  const avatarSrc =
    profile.avatarUrl && failedAvatarUrl !== profile.avatarUrl
      ? profile.avatarUrl
      : FALLBACK_AVATAR;

  const reputation = [
    {
      icon: Star,
      value: `${formatRating(profile.reputationScore)} / 5.0`,
      label: "Skor Rapor Kolaborasi (Anti Free-Rider)",
    },
    {
      icon: Trophy,
      value: `${profile.completedCompetitionsCount ?? 0} Lomba`,
      label: "Selesai Bersama Tim",
    },
    {
      icon: Handshake,
      value: `${profile.activeCollaborations?.length ?? 0} Tim`,
      label: "Kolaborasi Aktif Saat Ini",
    },
    {
      icon: MessageSquareText,
      value: `${summary?.totalReviews ?? profile.reviewsCount ?? 0} Ulasan`,
      label: "Rapor dari Rekan Setim",
    },
  ];

  const portfolios = Object.entries(profile.portfolioLinks || {})
    .filter(([, url]) => Boolean(url))
    .map(([key, url]) => {
      const meta = PORTFOLIO_META[key] || { icon: ExternalLink, title: key };
      return { key, icon: meta.icon, title: meta.title, url };
    });

  const collaborations = [
    ...(profile.activeCollaborations || []),
    ...(profile.pastCollaborations || []),
  ];

  return (
    <div className="flex min-h-screen flex-col bg-[#F8F9FA] text-[#0C0C20]">
      <Navbar active={isSelf ? "profil" : undefined} />

      <main className="mx-auto w-full max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
        <nav
          aria-label="Breadcrumb"
          className="mb-6 flex flex-wrap items-center gap-2 text-sm font-semibold text-[#D89201]"
        >
          {isSelf ? (
            <span>PROFIL KAMU ›</span>
          ) : (
            <>
              <Link
                href="/matchmaking"
                className="text-gray-500 transition hover:text-[#D89201] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D89201]"
              >
                MATCHMAKING ›
              </Link>
              <span>PROFIL {profile.name?.toUpperCase()} ›</span>
            </>
          )}
        </nav>

        <div className="grid items-start gap-5 md:grid-cols-2 xl:grid-cols-12">
          <section className="relative overflow-clip rounded-3xl bg-[#0C0C20] p-6 text-white shadow-lg xl:col-span-5">
            <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[#D89201]/10 blur-3xl" />

            <div className="relative z-10">
              <div className="mb-6 flex flex-wrap items-center gap-2 text-[11px] text-gray-300">
                <span className="rounded-full bg-white/15 px-3 py-1 font-semibold text-[#FEDC8A]">
                  {profile.role === "organizer" ? "ORGANIZER" : "MAHASISWA"}
                </span>
                {isSelf && profile.nim ? `NIM: ${profile.nim} • ` : ""}
                {profile.major || profile.faculty}
              </div>

              <div className="flex items-center gap-4">
                <div className="relative shrink-0">
                  <img
                    src={avatarSrc}
                    alt={profile.name}
                    onError={() => setFailedAvatarUrl(profile.avatarUrl || null)}
                    className="h-20 w-20 rounded-2xl bg-white/10 object-cover"
                  />
                  <span
                    className={`absolute -bottom-1 -right-1 h-5 w-5 rounded-full border-4 border-[#0C0C20] ${
                      profile.openToCollaborate
                        ? "bg-[#10B981] animate-pulse"
                        : "bg-gray-400"
                    }`}
                  />
                </div>

                <div>
                  <h1 className="text-2xl font-bold">{profile.name}</h1>
                  <p className="mt-2 inline-block rounded-full bg-[#D89201]/20 px-3 py-1 text-xs font-medium text-[#FEDC8A]">
                    {profile.roleTitle || "Peran belum diisi"}
                  </p>
                  <p className="mt-2 text-xs text-gray-300">
                    {profile.major ? `${profile.major} • ` : ""}
                    {profile.faculty}
                  </p>
                </div>
              </div>

              <p className="my-6 text-sm leading-6 text-gray-300">
                {profile.bio || "Belum menulis bio."}
              </p>

              {isSelf ? (
                <>
                  <button
                    type="button"
                    onClick={handleToggleAvailability}
                    aria-disabled={Boolean(profile.availabilityLocked)}
                    className={`mb-3 flex w-full items-center justify-between rounded-full bg-white/10 px-5 py-2.5 text-xs transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D89201] ${
                      profile.availabilityLocked
                        ? "cursor-not-allowed opacity-60"
                        : "cursor-pointer hover:bg-white/15"
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span
                        className={`h-2.5 w-2.5 rounded-full ${
                          profile.openToCollaborate
                            ? "bg-[#10B981] animate-pulse"
                            : "bg-gray-400"
                        }`}
                      />
                      <span>
                        {profile.openToCollaborate
                          ? "Open to Collaborate"
                          : "Not Available"}
                      </span>
                      {profile.availabilityLocked && (
                        <Lock className="h-3.5 w-3.5 text-[#FEDC8A]" aria-hidden="true" />
                      )}
                    </span>
                    <span className="font-semibold text-[#FEDC8A]">
                      {profile.availabilityLocked ? "Terkunci" : "Ubah Status"}
                    </span>
                  </button>
                  {availabilityMsg && (
                    <p className="mb-3 text-[11px] text-red-300">
                      {availabilityMsg}
                    </p>
                  )}
                  <Link
                    href="/profil/edit"
                    className="block rounded-full bg-[#D89201] px-6 py-3 text-center text-sm font-semibold text-[#0C0C20] transition hover:bg-[#FEC008] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FEC008]"
                  >
                    Kustomisasi Profil
                  </Link>
                </>
              ) : (
                <div className="space-y-2.5">
                  <button
                    type="button"
                    disabled={!profile.openToCollaborate || isInviteSent}
                    onClick={handleInviteClick}
                    className="block w-full cursor-pointer rounded-full bg-[#D89201] px-6 py-3 text-center text-sm font-semibold text-[#0C0C20] transition hover:bg-[#FEC008] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FEC008] disabled:cursor-default disabled:opacity-60"
                  >
                    {isInviteSent
                      ? "Undangan Terkirim ✓"
                      : profile.openToCollaborate
                      ? "Undang ke Tim"
                      : "Sedang Tidak Tersedia"}
                  </button>
                  {reviewableTeammates.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setIsReviewOpen(true)}
                      className="block w-full cursor-pointer rounded-full border border-white/20 bg-white/10 px-6 py-2.5 text-center text-xs font-semibold text-[#FEDC8A] transition hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D89201]"
                    >
                      Beri Ulasan Kolaborasi
                    </button>
                  )}
                </div>
              )}
            </div>
          </section>

          <ProfileCard title="Keahlian Unggulan" className="xl:col-span-4">
            <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-700">
              {skills.length} Skill Terdaftar
            </span>

            <p className="mt-4 text-xs leading-5 text-gray-500">
              Dinilai melalui peer-review tugas kompetisi riil dan validasi
              tautan portofolio.
            </p>

            <div className="my-6 flex flex-wrap gap-2">
              {skills.length === 0 && (
                <span className="text-xs text-gray-400">Belum ada skill.</span>
              )}
              {skills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-full bg-[#FEDC8A] px-3 py-2 text-xs font-semibold text-[#0C0C20]"
                >
                  {skill}
                </span>
              ))}
            </div>

            <div className="border-t border-gray-200 pt-4">
              <div className="mb-2 flex justify-between gap-2 text-[11px]">
                <span className="text-gray-500">Kelengkapan Profil</span>
                <span className="font-semibold text-[#8B5B00]">
                  {completeness}%
                </span>
              </div>
              <div
                role="progressbar"
                aria-label="Kelengkapan profil"
                aria-valuenow={completeness}
                aria-valuemin={0}
                aria-valuemax={100}
                className="h-2 rounded-full bg-gray-100"
              >
                <div
                  className="h-full rounded-full bg-[#D89201]"
                  style={{ width: `${completeness}%` }}
                />
              </div>
            </div>
          </ProfileCard>

          <ProfileCard
            title="Rapor Reputasi"
            className="xl:col-span-3 xl:col-start-10 xl:row-span-2 xl:row-start-1"
          >
            <div className="space-y-4">
              {reputation.map(({ icon: Icon, value, label }) => (
                <div
                  key={label}
                  className="flex items-center gap-3 rounded-2xl border border-gray-200 bg-[#F7F8FA] p-4"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-[#D89201] shadow-2xs">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xl font-bold">{value}</p>
                    <p className="mt-1 text-[10px] leading-4 text-gray-500">
                      {label}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {summary?.ratingBreakdown && (
              <div className="mt-5 space-y-1.5">
                {[5, 4, 3, 2, 1].map((star) => {
                  const count = summary.ratingBreakdown[star] || 0;
                  const pct = summary.totalReviews
                    ? Math.round((count / summary.totalReviews) * 100)
                    : 0;
                  return (
                    <div
                      key={star}
                      className="flex items-center gap-2 text-[10px] text-gray-500"
                    >
                      <span className="w-6">★{star}</span>
                      <div className="h-1.5 flex-1 rounded-full bg-gray-100">
                        <div
                          className="h-full rounded-full bg-[#D89201]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="w-4 text-right">{count}</span>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="mt-5 flex justify-between border-t border-gray-200 pt-4 text-[10px]">
              <span className="text-gray-500">
                Rata-rata{" "}
                {formatRating(summary?.averageRating ?? profile.reputationScore)}{" "}
                dari rekan
              </span>
              <span className="inline-flex items-center gap-1 font-medium text-emerald-600">
                <Check className="h-3 w-3" aria-hidden="true" />
                Terverifikasi
              </span>
            </div>
          </ProfileCard>

          <ProfileCard title="Portofolio Terverifikasi" className="xl:col-span-4">
            <p className="mb-4 text-xs leading-5 text-gray-500">
              Tautan portofolio dan karya mahasiswa.
            </p>

            <div className="space-y-3">
              {portfolios.length === 0 && (
                <p className="text-xs text-gray-400">
                  Belum ada tautan portofolio.
                </p>
              )}
              {portfolios.map(({ key, icon: Icon, title, url }) => (
                <a
                  key={key}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 rounded-xl border border-gray-200 bg-gray-50 p-3 transition hover:border-[#D89201] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D89201]"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#0C0C20] text-white">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold">{title}</p>
                    <p className="break-all text-[10px] text-gray-500">
                      {String(url).replace(/^https?:\/\//, "")}
                    </p>
                  </div>
                  <Check
                    className="h-4 w-4 shrink-0 text-emerald-500"
                    aria-hidden="true"
                  />
                </a>
              ))}
            </div>
          </ProfileCard>

          <ProfileCard
            title="Riwayat Podium & Kompetisi"
            className="xl:col-span-5"
          >
            <div className="space-y-3">
              {collaborations.length === 0 && (
                <p className="text-xs text-gray-400">
                  Belum ada riwayat kolaborasi tim.
                </p>
              )}
              {collaborations.map((collab) => (
                <article
                  key={`${collab.competitionId}-${collab.leaderId}-${collab.status}`}
                  className="rounded-2xl border border-gray-200 bg-gray-50 p-4"
                >
                  <div className="flex items-start gap-2">
                    <span
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] ${
                        collab.status === "active"
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-[#FEDC8A] text-[#0C0C20]"
                      }`}
                    >
                      <Trophy className="h-3 w-3" aria-hidden="true" />
                    </span>
                    <Link
                      href={`/competition/${collab.competitionId}`}
                      className="flex-1 text-xs font-semibold leading-5 transition hover:text-[#D89201] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D89201]"
                    >
                      {collab.competitionTitle}
                    </Link>
                    <span className="text-[10px] text-gray-500">
                      {collab.status === "active"
                        ? "Aktif"
                        : formatDate(collab.deadline, {
                            year: "numeric",
                            month: "short",
                          })}
                    </span>
                  </div>
                  <p className="my-2 text-xs text-gray-500">
                    {collab.competitionCategory} • {collab.myRole}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {(collab.teammates || []).map((mate) => (
                      <Link
                        key={mate.id}
                        href={`/profil/${mate.id}`}
                        className="inline-block rounded-full bg-[#FEDC8A] px-3 py-1 text-[10px] font-semibold text-[#0C0C20] transition hover:bg-[#FEC008] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D89201]"
                      >
                        {mate.name}
                      </Link>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </ProfileCard>

          <ProfileCard
            title="Rapor Kolaborasi (Peer Review) — Anti Free-Rider"
            action={
              !isSelf && reviewableTeammates.length > 0 ? (
                <button
                  type="button"
                  onClick={() => setIsReviewOpen(true)}
                  className="cursor-pointer rounded-full bg-[#D89201] px-4 py-2 text-xs font-semibold text-[#0C0C20] transition hover:bg-[#FEC008] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D89201]"
                >
                  Isi Rapor Kolaborasi
                </button>
              ) : null
            }
            className="md:col-span-2 xl:col-span-12"
          >
            <p className="mb-5 text-sm text-gray-500">
              Ulasan rekan satu tim setelah kompetisi selesai.
            </p>

            {reviewError ? (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#DC2626]/30 bg-[#FEE2E2]/50 p-4 text-xs text-[#DC2626]">
                <span>{reviewError}</span>
                <button
                  type="button"
                  onClick={load}
                  className="cursor-pointer rounded-full bg-white px-3 py-1.5 font-semibold text-[#0C0C20] hover:bg-gray-50"
                >
                  Muat Ulang
                </button>
              </div>
            ) : reviewData.reviews.length === 0 ? (
              <p className="text-xs text-gray-400">
                Belum ada ulasan dari rekan setim.
              </p>
            ) : (
              <div className="grid gap-5 md:grid-cols-2">
                {reviewData.reviews.map((review) => (
                  <article
                    key={review.id}
                    className="rounded-2xl border border-gray-200 bg-gray-50 p-5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        {review.reviewer?.id ? (
                          <Link
                            href={`/profil/${review.reviewer.id}`}
                            className="text-sm font-bold transition hover:text-[#D89201] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D89201]"
                          >
                            {review.reviewer.name}
                          </Link>
                        ) : (
                          <span className="text-sm font-bold">
                            {review.reviewer?.name || "Rekan Setim"}
                          </span>
                        )}
                        <p className="mt-1 text-xs text-gray-500">
                          {review.roleInTeam || "Anggota Tim"} •{" "}
                          {review.competition?.title}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 text-sm font-semibold text-[#D89201]">
                        <Star
                          className="h-3.5 w-3.5 fill-[#FEC008] text-[#D89201]"
                          aria-hidden="true"
                        />
                        {formatRating(review.rating)}
                      </span>
                    </div>

                    <p className="my-5 text-sm leading-6">{review.comment}</p>

                    <div className="flex flex-wrap gap-2">
                      <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs text-emerald-700">
                        Terverifikasi Rapor
                      </span>
                      <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs text-emerald-700">
                        {formatDate(review.createdAt)}
                      </span>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </ProfileCard>

          {isSelf && (
            <ProfileCard
              title="Keamanan Akun"
              className="md:col-span-2 xl:col-span-12"
            >
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <p className="text-sm text-gray-500">
                  Masuk sebagai{" "}
                  <strong className="text-[#0C0C20]">{profile.email}</strong>.
                  Keluar dari perangkat ini atau cabut semua sesi aktif di
                  perangkat lain.
                </p>
                <div className="flex shrink-0 flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={isLoggingOut}
                    onClick={() => handleLogout(false)}
                    className="cursor-pointer rounded-full bg-[#0C0C20] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#D89201] hover:text-[#0C0C20] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D89201] disabled:opacity-60"
                  >
                    Keluar
                  </button>
                  <button
                    type="button"
                    disabled={isLoggingOut}
                    onClick={() => handleLogout(true)}
                    className="cursor-pointer rounded-full border border-red-200 px-5 py-2.5 text-xs font-semibold text-red-600 transition hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DC2626] disabled:opacity-60"
                  >
                    Keluar dari Semua Perangkat
                  </button>
                </div>
              </div>
            </ProfileCard>
          )}
        </div>
      </main>

      <InviteModal
        open={isInviteOpen}
        receiver={profile}
        onClose={() => setIsInviteOpen(false)}
        onSent={() => setIsInviteSent(true)}
      />

      <ReviewModal
        open={isReviewOpen}
        teammates={reviewableTeammates}
        initialKey={
          reviewableTeammates[0] ? teammateKey(reviewableTeammates[0]) : undefined
        }
        onClose={() => setIsReviewOpen(false)}
        onSubmitted={() => {
          load();
        }}
      />

      <footer className="mt-auto border-t border-gray-200 bg-white px-6 py-6 text-center text-xs text-gray-500">
        © 2026 SobatPodium. Platform Agregator Kompetisi Mahasiswa Indonesia.
      </footer>
    </div>
  );
}