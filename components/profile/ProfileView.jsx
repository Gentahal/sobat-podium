"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "@/components/layout/Navbar";
import InviteModal from "@/components/modals/InviteModal";
import {
  authApi,
  formatDate,
  formatRating,
  profilApi,
  reviewsApi,
} from "@/lib/api";
import { useAuth } from "@/lib/useAuth";

const FALLBACK_AVATAR = "/assets/sobatpodium/profile-3.png";

const PORTFOLIO_META = {
  behance: ["Bē", "Behance Case Studies"],
  github: ["</>", "GitHub Repository"],
  linkedin: ["in", "LinkedIn Profil Resmi"],
  website: ["◉", "Website / Portofolio"],
};

function Card({ title, children, className = "" }) {
  return (
    <section
      className={`rounded-3xl border border-gray-200 bg-white p-6 shadow-sm ${className}`}
    >
      <h2 className="mb-5 text-lg font-semibold">{title}</h2>
      {children}
    </section>
  );
}

/** Persentase kelengkapan profil berdasarkan field yang terisi */
function computeCompleteness(p) {
  const checks = [
    p.name,
    p.faculty,
    p.major,
    p.roleTitle,
    p.bio,
    p.avatarUrl,
    p.skills?.length > 0,
    p.portfolioLinks && Object.keys(p.portfolioLinks).length > 0,
  ];
  return Math.round((checks.filter(Boolean).length / checks.length) * 100);
}

/**
 * Halaman profil (US-04).
 * - userId kosong → profil sendiri (GET /profil/me)
 * - userId diisi  → profil publik (GET /profil/:id); bila ternyata diri sendiri, isSelf=true
 */
export default function ProfileView({ userId }) {
  const router = useRouter();
  const { ready } = useAuth({ required: !userId });

  const [profile, setProfile] = useState(null);
  const [status, setStatus] = useState("loading");
  const [errorMessage, setErrorMessage] = useState("");
  const [reviewData, setReviewData] = useState({ summary: null, reviews: [] });
  const [availabilityMsg, setAvailabilityMsg] = useState("");
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [isInviteSent, setIsInviteSent] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const load = useCallback(() => {
    const request = userId ? profilApi.getProfile(userId) : profilApi.getMyProfile();
    return request
      .then((data) => {
        setProfile(data);
        setStatus("loaded");
        return reviewsApi.getByUser(data.id);
      })
      .then((res) => {
        if (res) setReviewData({ summary: res.summary, reviews: res.reviews || [] });
      })
      .catch((err) => {
        setErrorMessage(
          err?.status === 404 ? "Profil mahasiswa tidak ditemukan." : err?.message || ""
        );
        setStatus("error");
      });
  }, [userId]);

  useEffect(() => {
    if (ready) load();
  }, [ready, load]);

  const handleToggleAvailability = async () => {
    if (profile.availabilityLocked) {
      setAvailabilityMsg(
        "Terkunci selama kamu tergabung di tim lomba yang masih aktif (FR-4)."
      );
      return;
    }
    setAvailabilityMsg("");
    try {
      const updated = await profilApi.toggleAvailability(!profile.openToCollaborate);
      setProfile((prev) => ({ ...prev, openToCollaborate: updated.openToCollaborate }));
    } catch (err) {
      setAvailabilityMsg(err?.message || "Gagal mengubah status.");
    }
  };

  const handleLogout = async (allDevices) => {
    if (
      allDevices &&
      !window.confirm("Keluar dari semua perangkat? Semua sesi aktif akan dicabut.")
    ) {
      return;
    }
    setIsLoggingOut(true);
    try {
      if (allDevices) await authApi.logoutAll();
      else await authApi.logout();
    } catch {
      // Sesi lokal tetap dihapus oleh authApi
    } finally {
      router.replace("/login");
    }
  };

  if (status !== "loaded" || !profile) {
    return (
      <div className="flex min-h-screen flex-col bg-[#F8F9FA] text-[#0C0C20]">
        <Navbar active="profil" />
        <main className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          {status === "error" ? (
            <div className="mt-10 text-center py-16 bg-white rounded-3xl border border-gray-200 shadow-sm">
              <span className="text-4xl mb-4 block">🔍</span>
              <h1 className="text-lg font-bold mb-2">Gagal Memuat Profil</h1>
              <p className="text-sm text-gray-500 mb-6">{errorMessage}</p>
              <Link
                href="/matchmaking"
                className="rounded-full bg-[#D89201] px-6 py-3 text-sm font-semibold text-[#0C0C20] hover:bg-[#FEC008]"
              >
                Kembali ke Matchmaking
              </Link>
            </div>
          ) : (
            <div className="grid items-start gap-5 md:grid-cols-2 xl:grid-cols-12 animate-pulse mt-10">
              <div className="h-72 rounded-3xl bg-gray-200 xl:col-span-5" />
              <div className="h-72 rounded-3xl bg-gray-200 xl:col-span-4" />
              <div className="h-72 rounded-3xl bg-gray-200 xl:col-span-3" />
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

  const reputation = [
    ["★", `${formatRating(profile.reputationScore)} / 5.0`, "Skor Rapor Kolaborasi (Anti Free-Rider)"],
    ["🏆", `${profile.completedCompetitionsCount ?? 0} Lomba`, "Selesai Bersama Tim"],
    ["🤝", `${profile.activeCollaborations?.length ?? 0} Tim`, "Kolaborasi Aktif Saat Ini"],
    ["✍︎", `${summary?.totalReviews ?? profile.reviewsCount ?? 0} Ulasan`, "Rapor dari Rekan Setim"],
  ];

  const portfolios = Object.entries(profile.portfolioLinks || {})
    .filter(([, url]) => Boolean(url))
    .map(([key, url]) => {
      const [icon, title] = PORTFOLIO_META[key] || ["↗", key];
      return [icon, title, url];
    });

  const collaborations = [
    ...(profile.activeCollaborations || []),
    ...(profile.pastCollaborations || []),
  ];

  return (
    <div className="flex min-h-screen flex-col bg-[#F8F9FA] text-[#0C0C20]">
      <Navbar active={isSelf ? "profil" : undefined} />

      <main className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <p className="mb-6 text-sm font-semibold text-[#D89201]">
          {isSelf ? "PROFIL KAMU ›" : (
            <>
              <Link href="/matchmaking" className="text-gray-500 hover:text-[#D89201]">
                MATCHMAKING ›
              </Link>{" "}
              PROFIL {profile.name?.toUpperCase()} ›
            </>
          )}
        </p>

        <div className="grid items-start gap-5 md:grid-cols-2 xl:grid-cols-12">
          {/* Identitas mahasiswa */}
          <section className="rounded-3xl bg-[#2E2E44] p-6 text-white shadow-lg xl:col-span-5">
            <div className="mb-6 flex flex-wrap items-center gap-2 text-[11px] text-gray-300">
              <span className="rounded-full bg-white/15 px-3 py-1 text-[#FEDC8A]">
                {profile.role === "organizer" ? "ORGANIZER" : "MAHASISWA"}
              </span>
              {isSelf && profile.nim ? `NIM: ${profile.nim} • ` : ""}
              {profile.major || profile.faculty}
            </div>

            <div className="flex items-center gap-4">
              <div className="relative shrink-0">
                <img
                  src={profile.avatarUrl || FALLBACK_AVATAR}
                  alt={profile.name}
                  className="h-20 w-20 rounded-xl object-cover bg-white/10"
                />
                <span
                  className={`absolute -bottom-1 -right-1 h-5 w-5 rounded-full border-4 border-[#2E2E44] ${
                    profile.openToCollaborate ? "bg-emerald-500" : "bg-gray-400"
                  }`}
                />
              </div>

              <div>
                <h1 className="text-2xl font-bold">{profile.name}</h1>
                <p className="mt-2 inline-block rounded-full bg-[#D89201]/20 px-3 py-1 text-xs text-[#FEDC8A]">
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
                  className={`mb-3 flex w-full items-center justify-between rounded-full bg-white/10 px-5 py-2.5 text-xs transition ${
                    profile.availabilityLocked
                      ? "opacity-60 cursor-not-allowed"
                      : "hover:bg-white/15 cursor-pointer"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span
                      className={`h-2 w-2 rounded-full ${
                        profile.openToCollaborate ? "bg-emerald-500" : "bg-gray-400"
                      }`}
                    />
                    {profile.openToCollaborate ? "Open to Collaborate" : "Not Available"}
                    {profile.availabilityLocked && " 🔒"}
                  </span>
                  <span className="text-[#FEDC8A] font-semibold">
                    {profile.availabilityLocked ? "Terkunci" : "Ubah Status"}
                  </span>
                </button>
                {availabilityMsg && (
                  <p className="mb-3 text-[11px] text-red-300">{availabilityMsg}</p>
                )}
                <Link
                  href="/profil/edit"
                  className="block rounded-full bg-[#D89201] px-6 py-3 text-center text-sm font-semibold text-[#0C0C20] hover:bg-[#FEC008]"
                >
                  Kustomisasi Profil
                </Link>
              </>
            ) : (
              <button
                type="button"
                disabled={!profile.openToCollaborate || isInviteSent}
                onClick={() => setIsInviteOpen(true)}
                className="block w-full rounded-full bg-[#D89201] px-6 py-3 text-center text-sm font-semibold text-[#0C0C20] hover:bg-[#FEC008] disabled:opacity-60 disabled:cursor-default cursor-pointer"
              >
                {isInviteSent
                  ? "Undangan Terkirim ✓"
                  : profile.openToCollaborate
                  ? "Undang ke Tim"
                  : "Sedang Tidak Tersedia"}
              </button>
            )}
          </section>

          {/* Keahlian */}
          <Card title="Keahlian Unggulan" className="xl:col-span-4">
            <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs text-emerald-700">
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
                  className="rounded-full bg-[#FFDF94] px-3 py-2 text-xs font-medium"
                >
                  {skill}
                </span>
              ))}
            </div>

            <div className="border-t border-gray-200 pt-4">
              <div className="mb-2 flex justify-between gap-2 text-[11px]">
                <span className="text-gray-500">Kelengkapan Profil</span>
                <span className="font-semibold text-[#8B5B00]">{completeness}%</span>
              </div>
              <div className="h-2 rounded-full bg-gray-100">
                <div
                  className="h-full rounded-full bg-[#D89201]"
                  style={{ width: `${completeness}%` }}
                />
              </div>
            </div>
          </Card>

          {/* Reputasi */}
          <Card
            title="Rapor Reputasi"
            className="xl:col-span-3 xl:col-start-10 xl:row-span-2 xl:row-start-1"
          >
            <div className="space-y-4">
              {reputation.map(([icon, value, label]) => (
                <div
                  key={label}
                  className="flex items-center gap-3 rounded-2xl border border-gray-200 bg-[#F7F8FA] p-4"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-xl text-[#D89201]">
                    {icon}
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
                    <div key={star} className="flex items-center gap-2 text-[10px] text-gray-500">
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
                Rata-rata {formatRating(summary?.averageRating ?? profile.reputationScore)} dari rekan
              </span>
              <span className="text-emerald-600">✓ Terverifikasi</span>
            </div>
          </Card>

          {/* Portofolio */}
          <Card title="Portofolio Terverifikasi" className="xl:col-span-4">
            <p className="mb-4 text-xs leading-5 text-gray-500">
              Tautan portofolio dan karya mahasiswa.
            </p>

            <div className="space-y-3">
              {portfolios.length === 0 && (
                <p className="text-xs text-gray-400">Belum ada tautan portofolio.</p>
              )}
              {portfolios.map(([icon, title, url]) => (
                <a
                  key={title}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 rounded-xl border border-gray-200 bg-gray-50 p-3 hover:border-[#D89201]"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#0C0C20] text-xs font-bold text-white">
                    {icon}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold">{title}</p>
                    <p className="break-all text-[10px] text-gray-500">
                      {String(url).replace(/^https?:\/\//, "")}
                    </p>
                  </div>
                  <span className="text-emerald-500">✓</span>
                </a>
              ))}
            </div>
          </Card>

          {/* Riwayat kompetisi */}
          <Card title="Riwayat Podium & Kompetisi" className="xl:col-span-5">
            <div className="space-y-3">
              {collaborations.length === 0 && (
                <p className="text-xs text-gray-400">Belum ada riwayat kolaborasi tim.</p>
              )}
              {collaborations.map((collab) => (
                <article
                  key={`${collab.competitionId}-${collab.leaderId}`}
                  className="rounded-2xl border border-gray-200 bg-gray-50 p-4"
                >
                  <div className="flex items-start gap-2">
                    <span>{collab.status === "active" ? "🚀" : "🏅"}</span>
                    <Link
                      href={`/competition/${collab.competitionId}`}
                      className="flex-1 text-xs font-semibold leading-5 hover:text-[#D89201]"
                    >
                      {collab.competitionTitle}
                    </Link>
                    <span className="text-[10px] text-gray-500">
                      {collab.status === "active" ? "Aktif" : formatDate(collab.deadline, { year: "numeric", month: "short" })}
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
                        className="inline-block rounded-full bg-[#FFDF94] px-3 py-1 text-[10px] hover:bg-[#FEC008]"
                      >
                        {mate.name}
                      </Link>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </Card>

          {/* Ulasan rekan tim */}
          <Card
            title="Rapor Kolaborasi (Peer Review) — Anti Free-Rider"
            className="md:col-span-2 xl:col-span-12"
          >
            <p className="mb-5 text-sm text-gray-500">
              Ulasan rekan satu tim setelah kompetisi selesai.
            </p>

            {reviewData.reviews.length === 0 ? (
              <p className="text-xs text-gray-400">Belum ada ulasan dari rekan setim.</p>
            ) : (
              <div className="grid gap-5 md:grid-cols-2">
                {reviewData.reviews.map((review) => (
                  <article
                    key={review.id}
                    className="rounded-2xl border border-gray-200 bg-gray-50 p-5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <Link
                          href={`/profil/${review.reviewer?.id}`}
                          className="text-sm font-bold hover:text-[#D89201]"
                        >
                          {review.reviewer?.name}
                        </Link>
                        <p className="mt-1 text-xs text-gray-500">
                          {review.roleInTeam || "Anggota Tim"} • {review.competition?.title}
                        </p>
                      </div>
                      <span className="text-sm font-semibold text-[#D89201]">
                        ★ {formatRating(review.rating)}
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
          </Card>

          {/* Keamanan akun (sesi login) */}
          {isSelf && (
            <Card title="Keamanan Akun" className="md:col-span-2 xl:col-span-12">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <p className="text-sm text-gray-500">
                  Masuk sebagai <strong className="text-[#0C0C20]">{profile.email}</strong>.
                  Keluar dari perangkat ini atau cabut semua sesi aktif di perangkat lain.
                </p>
                <div className="flex gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={isLoggingOut}
                    onClick={() => handleLogout(false)}
                    className="rounded-full bg-[#0C0C20] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#D89201] hover:text-[#0C0C20] transition disabled:opacity-60 cursor-pointer"
                  >
                    Keluar
                  </button>
                  <button
                    type="button"
                    disabled={isLoggingOut}
                    onClick={() => handleLogout(true)}
                    className="rounded-full border border-red-200 px-5 py-2.5 text-xs font-semibold text-red-600 hover:bg-red-50 transition disabled:opacity-60 cursor-pointer"
                  >
                    Keluar dari Semua Perangkat
                  </button>
                </div>
              </div>
            </Card>
          )}
        </div>
      </main>

      <InviteModal
        open={isInviteOpen}
        receiver={profile}
        onClose={() => setIsInviteOpen(false)}
        onSent={() => setIsInviteSent(true)}
      />

      <footer className="mt-auto border-t border-gray-200 bg-white px-6 py-6 text-center text-xs text-gray-500">
        © 2026 SobatPodium. Platform Agregator Kompetisi Mahasiswa Indonesia.
      </footer>
    </div>
  );
}
