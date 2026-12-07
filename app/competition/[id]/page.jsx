"use client";

import { Suspense, use, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  Bookmark,
  BookmarkCheck,
  UserPlus,
  Share2,
  ArrowUpRight,
  CheckCircle2,
  ChevronRight,
  Circle,
  Clock,
  Star,
  Trophy,
  Users,
  Zap,
} from "lucide-react";
import { requiredSkills } from "../../../data/competitionDetail";
import { TeamDetailSection } from "@/components/detail-team";
import Navbar from "@/components/layout/Navbar";
import { useAuth } from "@/lib/useAuth";
import InviteModal from "@/components/modals/InviteModal";
import {
  competitionsApi,
  formatDate,
  formatRating,
  getCountdownLabel,
  isAuthenticated,
} from "@/lib/api";

// ============================================================
// COMPONENT: DetailBreadcrumb
// ============================================================

function DetailBreadcrumb({ title = "DETAIL & CARI TIM", countdown = "" }) {
  return (
    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-2 text-sm font-bold text-[#6B7280]"
      >
        <Link
          href="/competition"
          className="hover:text-[#D89201] cursor-pointer uppercase transition-colors"
        >
          LOMBA
        </Link>
        <ChevronRight className="w-4 h-4 text-[#6B7280]" />
        <span className="text-[#D89201] uppercase line-clamp-1">{title}</span>
        <ChevronRight className="w-4 h-4 text-[#D89201]" />
      </nav>

      <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#FEF2F2] border border-[#FEE2E2] text-[#DC2626] font-bold text-xs shadow-sm">
        <span>🚨 🔥</span> {countdown} • Batas Akhir Pendaftaran
      </div>
    </div>
  );
}

// ============================================================
// COMPONENT: DetailHeroCard
// ============================================================

function DetailHeroCard({ data, onCreateTeam, isSaved, onToggleSave, isSaving }) {
  const handleCopyLink = () => {
    if (typeof window !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
      alert("Tautan lomba berhasil disalin ke clipboard!");
    }
  };

  return (
    <section className="bg-[#0C0C20] rounded-[28px] p-7 sm:p-9 md:p-10 flex flex-col justify-between shadow-lg relative overflow-clip">
      {/* Subtle radial ambient glow */}
      <div className="absolute -top-24 -left-24 w-80 h-80 bg-[#D89201]/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10">
        {/* Top row: Badges and Rulebook button */}
        <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#1A1A32] border border-[#D89201]/40 text-[#FEDC8A] text-xs font-semibold tracking-wide">
            <span>🏅</span> {data.category}
          </div>

          <a
            href={data.registrationUrl || "#"}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 pl-4 pr-1.5 py-1.5 rounded-full bg-white text-[#0C0C20] font-bold text-xs hover:bg-gray-200 transition-colors"
          >
            Halaman Resmi
            <span className="bg-[#0C0C20] text-white p-1 rounded-full flex items-center justify-center">
              <ArrowUpRight className="w-3.5 h-3.5" />
            </span>
          </a>
        </div>

        {/* Headline with inline arrow */}
        <h1 className="text-2xl sm:text-3xl md:text-[40px] font-extrabold tracking-tight text-white leading-tight mb-4 flex items-center flex-wrap gap-3">
          {data.title}{" "}
          <span className="text-[#D89201] text-2xl sm:text-3xl md:text-[36px] font-medium leading-none">
            →
          </span>
        </h1>

        {/* Description */}
        <p className="text-gray-300 text-sm md:text-[15px] leading-relaxed mb-6 max-w-2xl">
          {data.description}
        </p>

        {/* Urgency Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#FEE2E2] border border-[#DC2626] text-[#DC2626] font-bold text-xs mb-10">
          <span>⏱️ 🔥</span> {data.deadline}
        </div>

        {/* Divider before actions */}
        <hr className="border-[#2D2D4D] mb-6" />

        {/* Bottom Actions and Footer Text (Stacked vertically) */}
        <div className="flex flex-col gap-5">
          {/* Action Buttons */}
          <div className="flex flex-wrap gap-3 w-full sm:w-auto">
            <button
              type="button"
              onClick={onCreateTeam}
              className="flex-1 sm:flex-none bg-[#D89201] hover:bg-[#FEC008] text-[#0C0C20] font-bold py-3 px-6 rounded-xl text-sm transition-colors inline-flex justify-center items-center gap-2 cursor-pointer"
            >
              Buat Tim <UserPlus className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleCopyLink}
              className="flex-1 sm:flex-none bg-transparent hover:bg-[#1A1A32] border border-[#2D2D4D] text-white font-bold py-3 px-6 rounded-xl text-sm transition-colors inline-flex justify-center items-center gap-2 cursor-pointer"
            >
              <Share2 className="w-4 h-4" /> Salin Tautan Lomba
            </button>
            <button
              type="button"
              onClick={onToggleSave}
              disabled={isSaving}
              className={`flex-1 sm:flex-none border font-bold py-3 px-6 rounded-xl text-sm transition-colors inline-flex justify-center items-center gap-2 cursor-pointer disabled:opacity-60 ${
                isSaved
                  ? "bg-[#FEDC8A] border-[#D89201] text-[#0C0C20] hover:bg-[#FEC008]"
                  : "bg-transparent hover:bg-[#1A1A32] border-[#2D2D4D] text-white"
              }`}
            >
              {isSaved ? (
                <>
                  <BookmarkCheck className="w-4 h-4" /> Tersimpan
                </>
              ) : (
                <>
                  <Bookmark className="w-4 h-4" /> Simpan Lomba
                </>
              )}
            </button>
          </div>

          {/* Footer Text */}
          <div className="text-[13px] text-gray-300 font-medium flex flex-wrap items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#10B981]"></span>
            {data.footerText}
          </div>
        </div>
      </div>
    </section>
  );
}

// ============================================================
// COMPONENT: SidebarSkills
// ============================================================

function SidebarSkills({ skills, teamSizeLabel = "3 Orang / Tim" }) {
  return (
    <section className="bg-white rounded-3xl border border-[#E5E7EB] shadow-sm p-6">
      <div className="flex items-start justify-between mb-4">
        <h3 className="text-lg font-bold text-[#0C0C20] leading-tight">
          Keahlian
          <br />
          Dibutuhkan
        </h3>
        <span className="bg-[#F3F4F6] text-[#4B5563] text-[11px] font-bold px-3 py-1 rounded-full">
          {teamSizeLabel}
        </span>
      </div>
      <p className="text-sm text-[#6B7280] mb-5 leading-relaxed">
        Formasi standar podium untuk divisi kompetisi ini:
      </p>

      <div className="space-y-2 mb-5">
        {skills.roles.map((role) => (
          <div
            key={role}
            className="flex items-center justify-between px-4 py-2.5 rounded-full bg-[#FEDC8A] border border-[#D89201]/30"
          >
            <span className="text-xs font-bold text-[#0C0C20] flex items-center gap-2">
              <Zap className="w-3.5 h-3.5 text-[#D89201] fill-[#D89201]" />
              {role}
            </span>
            <span className="text-[10px] font-extrabold text-[#7A5200] bg-white/60 px-2 py-0.5 rounded-full">
              Wajib
            </span>
          </div>
        ))}
      </div>

      <p className="text-xs font-bold text-[#0C0C20] uppercase tracking-wider mb-3">
        Tools &amp; Metodologi Utama:
      </p>
      <div className="flex flex-wrap gap-2 mb-5">
        {skills.tools.map((tool) => (
          <span
            key={tool}
            className="px-3 py-1.5 rounded-full bg-[#F3F4F6] border border-[#E5E7EB] text-xs font-medium text-[#374151]"
          >
            {tool}
          </span>
        ))}
      </div>

      <div className="p-3.5 rounded-2xl bg-[#FFFBEB] border border-[#FDE68A] text-xs text-[#92400E] leading-relaxed">
        <span className="font-bold">💡 Catatan:</span> {skills.note}
      </div>
    </section>
  );
}

// ============================================================
// COMPONENT: SidebarMetrics
// ============================================================

function SidebarMetrics({ metrics }) {
  return (
    <section className="bg-white rounded-3xl border border-[#E5E7EB] shadow-sm p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-bold text-[#0C0C20]">
          Metrik &amp; Reward
        </h3>
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#ECFDF5] text-[#10B981] text-[11px] font-bold">
          <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]"></span>
          Terverifikasi
        </span>
      </div>

      {/* 2x2 Metrics Grid */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        <div className="p-3.5 rounded-2xl bg-[#F9FAFB] border border-[#F3F4F6]">
          <div className="w-8 h-8 rounded-xl bg-[#FEF3C7] text-[#D89201] flex items-center justify-center mb-2">
            <Trophy className="w-4 h-4" />
          </div>
          <div className="text-base font-extrabold text-[#0C0C20]">
            {metrics.prize}
          </div>
          <div className="text-[11px] text-[#6B7280]">Total Hadiah</div>
        </div>

        <div className="p-3.5 rounded-2xl bg-[#F9FAFB] border border-[#F3F4F6]">
          <div className="w-8 h-8 rounded-xl bg-[#EEF2FF] text-[#4F46E5] flex items-center justify-center mb-2">
            <Star className="w-4 h-4" />
          </div>
          <div className="text-base font-extrabold text-[#0C0C20]">
            {metrics.points}
          </div>
          <div className="text-[11px] text-[#6B7280]">Tingkat Lomba</div>
        </div>

        <div className="p-3.5 rounded-2xl bg-[#F9FAFB] border border-[#F3F4F6]">
          <div className="w-8 h-8 rounded-xl bg-[#ECFDF5] text-[#10B981] flex items-center justify-center mb-2">
            <Users className="w-4 h-4" />
          </div>
          <div className="text-base font-extrabold text-[#0C0C20]">
            {metrics.maxTeam}
          </div>
          <div className="text-[11px] text-[#6B7280]">Maksimal Tim</div>
        </div>

        <div className="p-3.5 rounded-2xl bg-[#F9FAFB] border border-[#F3F4F6]">
          <div className="w-8 h-8 rounded-xl bg-[#FEF2F2] text-[#DC2626] flex items-center justify-center mb-2">
            <Clock className="w-4 h-4" />
          </div>
          <div className="text-base font-extrabold text-[#0C0C20]">
            {metrics.candidatesReady}
          </div>
          <div className="text-[11px] text-[#6B7280]">Siap Gabung</div>
        </div>
      </div>

      {/* Requirements List */}
      <div className="border-t border-[#E5E7EB] pt-5">
        <h4 className="text-xs font-bold text-[#0C0C20] uppercase tracking-wider mb-3">
          Persyaratan Administrasi:
        </h4>
        <ul className="space-y-2.5">
          {metrics.requirements.map((req) => (
            <li
              key={req}
              className="flex items-center gap-2.5 text-xs text-[#4B5563] font-medium"
            >
              <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0" />
              <span>{req}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

// ============================================================
// COMPONENT: SidebarTimeline
// ============================================================

function SidebarTimeline({ timeline }) {
  return (
    <section className="bg-white rounded-3xl border border-[#E5E7EB] shadow-sm p-6">
      <h3 className="text-lg font-bold text-[#0C0C20] mb-5">
        Tahapan &amp; Timeline
      </h3>

      <div className="relative pl-6 space-y-6 before:content-[''] before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-0.5 before:bg-[#E5E7EB]">
        {timeline.map((step) => (
          <div key={step.title} className="relative">
            {/* Step Indicator Dot */}
            <div className="absolute -left-6 top-0.5 bg-white">
              {step.status === "completed" && (
                <CheckCircle2 className="w-5 h-5 text-[#10B981] fill-[#ECFDF5]" />
              )}
              {step.status === "active" && (
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#FEF2F2] ring-4 ring-[#FEE2E2]">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#DC2626] animate-ping" />
                </span>
              )}
              {step.status === "pending" && (
                <Circle className="w-5 h-5 text-[#D1D5DB] fill-white" />
              )}
            </div>

            {/* Step Content */}
            <div>
              <h4
                className={`text-sm font-bold ${
                  step.status === "active" ? "text-[#0C0C20]" : "text-[#4B5563]"
                }`}
              >
                {step.title}
              </h4>

              {step.badge && (
                <div className="inline-block px-2 py-0.5 bg-[#FEE2E2] text-[#DC2626] text-[10px] font-bold rounded mt-1 mb-1">
                  {step.badge}
                </div>
              )}

              <p
                className={`text-[11px] ${
                  step.status === "active"
                    ? "text-[#D89201] font-medium"
                    : "text-[#9CA3AF]"
                }`}
              >
                {step.date}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

// ============================================================
// MAIN PAGE: CompetitionDetail
// ============================================================

function mapRecommendationToCandidate(user) {
  const links = user.portfolioLinks || {};
  return {
    id: user.id,
    name: user.name,
    roleTitle: user.roleTitle,
    major: `${user.major || user.faculty || "-"}`,
    role: user.roleTitle || "Mahasiswa",
    rating: formatRating(user.reputationScore),
    completed: user.completedCompetitionsCount ?? 0,
    verified: Number(user.reputationScore) > 0,
    badge:
      typeof user.matchScore === "number"
        ? `Match Score ${user.matchScore}%${
            user.matchedSkills?.length ? ` • ${user.matchedSkills.join(", ")}` : ""
          }`
        : "Terverifikasi Rapor Kolaborasi",
    desc: user.bio || "Mahasiswa aktif siap berkolaborasi lintas fakultas.",
    skills: Array.isArray(user.skills) ? user.skills : [],
    isOpen: Boolean(user.openToCollaborate),
    image: user.avatarUrl,
    portfolioUrl: links.github || links.behance || links.linkedin || links.website,
  };
}

function buildTimeline(comp) {
  return [
    {
      title: "Publikasi Lomba",
      date: formatDate(comp.createdAt),
      status: "completed",
    },
    {
      title: "Batas Pendaftaran & Pembentukan Tim",
      date: formatDate(comp.deadline, {
        day: "numeric",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
      badge: comp.isExpired ? null : getCountdownLabel(comp),
      status: comp.isExpired ? "completed" : "active",
    },
    {
      title: "Isi Rapor Kolaborasi Tim",
      date: "Dibuka setelah deadline lewat",
      status: comp.isExpired ? "active" : "pending",
    },
  ];
}

function CompetitionDetailContent({ params }) {
  const router = useRouter();
  const unwrappedParams = params
    ? typeof params.then === "function"
      ? use(params)
      : params
    : {};
  const routeParams = useParams();
  const id = unwrappedParams?.id || routeParams?.id;

  const { user, ready } = useAuth({ required: false });
  const numericId = Number(id);
  const invalidId = !Number.isFinite(numericId) || numericId <= 0;

  const [comp, setComp] = useState(null);
  const [status, setStatus] = useState("loading");
  const [errorMessage, setErrorMessage] = useState("");
  const [candidates, setCandidates] = useState([]);
  const [candidatesStatus, setCandidatesStatus] = useState("loading");
  const [isSaved, setIsSaved] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [inviteTarget, setInviteTarget] = useState(null);

  useEffect(() => {
    if (invalidId) return;

    competitionsApi
      .getById(numericId)
      .then((res) => {
        setComp(res);
        setIsSaved(Boolean(res?.isSaved));
        setStatus("loaded");
      })
      .catch((err) => {
        setErrorMessage(
          err?.status === 404 ? "Lomba tidak ditemukan." : err?.message || ""
        );
        setStatus("error");
      });
  }, [numericId, invalidId]);

  useEffect(() => {
    if (invalidId || !ready || !user) return;

    competitionsApi
      .getRecommendations(numericId, { limit: 9 })
      .then((res) => {
        setCandidates(
          (res?.recommendations || []).map(mapRecommendationToCandidate)
        );
        setCandidatesStatus("loaded");
      })
      .catch(() => setCandidatesStatus("error"));
  }, [numericId, invalidId, ready, user]);

  const candidatesView = ready && !user ? "guest" : candidatesStatus;

  const handleToggleSave = async () => {
    if (!isAuthenticated()) {
      router.push(`/login?next=/competition/${id}`);
      return;
    }
    setIsSaving(true);
    try {
      const res = isSaved
        ? await competitionsApi.unsave(comp.id)
        : await competitionsApi.save(comp.id);
      setIsSaved(Boolean(res?.isSaved));
    } catch (err) {
      alert(err?.message || "Gagal menyimpan lomba.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleInviteCandidate = (candidate) => {
    setInviteTarget(candidate);
  };

  const handleViewProfile = (candidate) => {
    router.push(`/profil/${candidate.id}`);
  };

  if (status === "loading" && !invalidId) {
    return (
      <div className="min-h-screen w-full max-w-full bg-[#FAFAFA] font-sans pb-16">
        <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-pulse">
          <div className="h-8 w-64 bg-gray-200 rounded-full mb-6" />
          <div className="h-64 bg-gray-200 rounded-3xl" />
        </main>
      </div>
    );
  }

  if (status === "error" || !comp) {
    return (
      <div className="min-h-screen w-full max-w-full bg-[#FAFAFA] font-sans pb-16">
        <main className="max-w-3xl w-full mx-auto px-4 py-16 text-center">
          <span className="text-4xl mb-4 block">🔍</span>
          <h1 className="text-xl font-bold text-[#0C0C20] mb-2">
            Gagal Memuat Detail Lomba
          </h1>
          <p className="text-sm text-[#6B7280] mb-6">
            {invalidId ? "ID lomba tidak valid." : errorMessage}
          </p>
          <Link
            href="/competition"
            className="bg-[#D89201] hover:bg-[#FEC008] text-[#0C0C20] font-bold py-2.5 px-6 rounded-full text-sm transition-colors"
          >
            Kembali ke Daftar Lomba
          </Link>
        </main>
      </div>
    );
  }

  const countdown = getCountdownLabel(comp);
  const currentDetail = {
    id: comp.id,
    title: comp.title,
    category: `${comp.category} • ${comp.organizer}`,
    description: comp.description,
    deadline: `${countdown} (${formatDate(comp.deadline)})`,
    registrationUrl: comp.registrationUrl,
    footerText: comp.isExpired
      ? "Pendaftaran lomba sudah ditutup — riwayat tim tetap tercatat di Rapor Kolaborasi."
      : `${candidates.length} mahasiswa cocok direkomendasikan berdasarkan skill yang dibutuhkan.`,
  };

  const currentSkills = {
    ...requiredSkills,
    roles: comp.requiredSkills?.length > 0 ? comp.requiredSkills.slice(0, 3) : [],
    tools: comp.requiredSkills || [],
    note: `Tim terdiri dari ${comp.teamSizeMin}–${comp.teamSizeMax} mahasiswa. Satu orang hanya bisa tergabung di satu tim per lomba.`,
  };

  const currentMetrics = {
    prize: comp.prizePool ? String(comp.prizePool).split("+")[0].trim() : "-",
    points: comp.level || "-",
    maxTeam: `${comp.teamSizeMax} Orang`,
    candidatesReady: `${candidates.length} Kandidat`,
    requirements: comp.requirements || [],
  };

  return (
    <div className="min-h-screen w-full max-w-full bg-[#FAFAFA] font-sans pb-16">
      <Navbar active="competition" />
      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Top Breadcrumb & Alerts */}
        <DetailBreadcrumb title={currentDetail.title} countdown={countdown} />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* LEFT COLUMN: Hero & Candidates (Team Detail) */}
          <div className="lg:col-span-8 space-y-6">
            <DetailHeroCard
              data={currentDetail}
              isSaved={isSaved}
              isSaving={isSaving}
              onToggleSave={handleToggleSave}
              onCreateTeam={() => router.push(`/buat-tim?competitionId=${comp.id}`)}
            />

            {candidatesView === "guest" ? (
              <div className="mt-8 bg-white rounded-2xl border border-[#E5E7EB] p-8 text-center shadow-sm">
                <h3 className="text-lg font-bold text-[#0C0C20] mb-2">
                  Mahasiswa Siap Diajak
                </h3>
                <p className="text-sm text-[#6B7280] mb-5">
                  Masuk terlebih dahulu untuk melihat rekomendasi rekan tim yang cocok.
                </p>
                <Link
                  href={`/login?next=/competition/${comp.id}`}
                  className="bg-[#D89201] hover:bg-[#FEC008] text-[#0C0C20] font-bold py-2.5 px-6 rounded-full text-sm transition-colors"
                >
                  Masuk &amp; Cari Rekan
                </Link>
              </div>
            ) : candidatesView === "loaded" && candidates.length === 0 ? (
              <div className="mt-8 bg-white rounded-2xl border border-[#E5E7EB] p-8 text-center shadow-sm">
                <p className="text-sm text-[#6B7280]">
                  Belum ada mahasiswa yang cocok untuk lomba ini.
                </p>
              </div>
            ) : (
              <TeamDetailSection
                candidates={candidates}
                totalAvailable={`${candidates.length} Tersedia`}
                totalCount={candidates.length}
                onInvite={handleInviteCandidate}
                onViewProfile={handleViewProfile}
              />
            )}
          </div>

          {/* RIGHT COLUMN: Sidebar Cards */}
          <div className="lg:col-span-4 space-y-6">
            <SidebarSkills
              skills={currentSkills}
              teamSizeLabel={`${comp.teamSizeMin}–${comp.teamSizeMax} Orang / Tim`}
            />
            <SidebarMetrics metrics={currentMetrics} />
            <SidebarTimeline timeline={buildTimeline(comp)} />
          </div>
        </div>
      </main>

      <InviteModal
        open={Boolean(inviteTarget)}
        receiver={inviteTarget}
        defaultCompetitionId={comp.id}
        onClose={() => setInviteTarget(null)}
      />
    </div>
  );
}

export default function CompetitionDetail({ params }) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen w-full max-w-full bg-[#FAFAFA] font-sans pb-16">
          <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-pulse">
            <div className="h-8 w-64 bg-gray-200 rounded-full mb-6" />
            <div className="h-64 bg-gray-200 rounded-3xl" />
          </main>
        </div>
      }
    >
      <CompetitionDetailContent params={params} />
    </Suspense>
  );
}
