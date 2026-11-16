"use client";

import { Suspense, use, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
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
import {
  getCompetitionById,
  detailData,
  requiredSkills,
  metricsData,
  timelineData,
  mockCandidates,
} from "../../../data/competitionDetail";
import { TeamDetailSection } from "@/components/detail-team";
import {
  competitionsApi,
  getCurrentUserId,
  invitationsApi,
} from "@/lib/api";

// ============================================================
// COMPONENT: DetailBreadcrumb
// ============================================================

function DetailBreadcrumb({ title = "DETAIL & CARI TIM", daysRemaining = 2 }) {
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
        <span>🚨 🔥</span> H-{daysRemaining} Batas Akhir Submit Kampus
      </div>
    </div>
  );
}

// ============================================================
// COMPONENT: DetailHeroCard
// ============================================================

function DetailHeroCard({ data, onCreateTeam }) {
  const handleCopyLink = () => {
    if (typeof window !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
      alert("Tautan lomba berhasil disalin ke clipboard!");
    }
  };

  return (
    <section className="bg-[#0C0C20] rounded-[28px] p-7 sm:p-9 md:p-10 flex flex-col justify-between shadow-lg relative overflow-hidden">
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
            Rulebook.pdf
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

function SidebarSkills({ skills }) {
  return (
    <section className="bg-white rounded-3xl border border-[#E5E7EB] shadow-sm p-6">
      <div className="flex items-start justify-between mb-4">
        <h3 className="text-lg font-bold text-[#0C0C20] leading-tight">
          Keahlian
          <br />
          Dibutuhkan
        </h3>
        <span className="bg-[#F3F4F6] text-[#4B5563] text-[11px] font-bold px-3 py-1 rounded-full">
          3 Orang / Tim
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
          <div className="text-[11px] text-[#6B7280]">Poin TAK / SKPI</div>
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
  return {
    id: user.id,
    name: user.name,
    major: `${user.major || user.faculty || "Informatika"}`,
    role: user.roleTitle || "Hipster (Lead UI/UX)",
    rating: Number(user.reputationScore || 4.8).toFixed(1),
    completed: user.completedCompetitionsCount ?? 4,
    verified: true,
    badge:
      typeof user.matchScore === "number"
        ? `Match Score ${user.matchScore}% • Bebas Free-Rider`
        : "Terverifikasi Rapor Kolaborasi",
    desc:
      user.bio ||
      "Mahasiswa aktif siap berkolaborasi lintas fakultas tanpa free-rider.",
    skills:
      Array.isArray(user.skills) && user.skills.length > 0
        ? user.skills
        : ["UI/UX Design", "Figma"],
    isOpen: Boolean(user.openToCollaborate ?? true),
    image:
      user.avatarUrl ||
      "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=100&auto=format&fit=crop&q=80",
  };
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

  const fallbackComp = getCompetitionById(id);

  const [apiComp, setApiComp] = useState(null);
  const [candidates, setCandidates] = useState(mockCandidates);

  useEffect(() => {
    const numericId = Number(id);
    if (!Number.isFinite(numericId) || numericId <= 0) return;

    const currentUserId = getCurrentUserId();

    competitionsApi
      .getById(numericId)
      .then((res) => {
        if (res?.id) {
          setApiComp(res);
        }
      })
      .catch(() => {});

    competitionsApi
      .getRecommendations(numericId, currentUserId)
      .then((res) => {
        if (
          Array.isArray(res?.recommendations) &&
          res.recommendations.length > 0
        ) {
          setCandidates(res.recommendations.map(mapRecommendationToCandidate));
        }
      })
      .catch(() => {});
  }, [id]);

  const currentDetail = apiComp
    ? {
        ...detailData,
        id: apiComp.id,
        title: apiComp.title,
        category: `${apiComp.category} • ${apiComp.organizer}`,
        description: apiComp.description || detailData.description,
        deadline: `Sisa ${apiComp.daysRemaining ?? 2} Hari (${new Date(
          apiComp.deadline
        ).toLocaleDateString("id-ID", {
          day: "numeric",
          month: "long",
          year: "numeric",
        })})`,
        daysRemaining: apiComp.daysRemaining ?? 2,
        registrationUrl: apiComp.registrationUrl,
        footerText: detailData.footerText,
      }
    : {
        ...detailData,
        title: fallbackComp.title,
        category: fallbackComp.category,
        description: fallbackComp.description || detailData.description,
        deadline: fallbackComp.deadline || detailData.deadline,
        daysRemaining: fallbackComp.daysLeft ?? 2,
        footerText: fallbackComp.footerText || detailData.footerText,
      };

  const currentSkills = {
    ...requiredSkills,
    roles:
      apiComp?.requiredSkills?.length > 0
        ? apiComp.requiredSkills.slice(0, 3)
        : fallbackComp.rolesNeeded || requiredSkills.roles,
    tools:
      apiComp?.requiredSkills?.length > 0
        ? apiComp.requiredSkills
        : fallbackComp.tools || requiredSkills.tools,
    note: fallbackComp.note || requiredSkills.note,
  };

  const rawPrize = apiComp?.prizePool || fallbackComp.prize;
  const currentMetrics = {
    ...metricsData,
    prize: rawPrize
      ? String(rawPrize).split("+")[0].trim()
      : metricsData.prize,
    points: fallbackComp.takPoints
      ? `${fallbackComp.takPoints} Poin TAK`
      : metricsData.points,
    maxTeam: apiComp?.teamSizeMax
      ? `${apiComp.teamSizeMax} Orang`
      : fallbackComp.maxTeam || metricsData.maxTeam,
    candidatesReady: `${candidates.length} Kandidat`,
    requirements:
      Array.isArray(apiComp?.requirements) && apiComp.requirements.length > 0
        ? apiComp.requirements
        : fallbackComp.requirements || metricsData.requirements,
  };

  const handleInviteCandidate = async (candidate) => {
    const senderId = getCurrentUserId();
    const competitionId = Number(apiComp?.id || id) || 1;
    try {
      await invitationsApi.sendInvitation({
        senderId,
        receiverId: candidate.id,
        competitionId,
        role: candidate.role || "Anggota Tim",
        message: `Halo ${candidate.name}! Kami melihat keahlian kamu sangat cocok untuk lomba "${currentDetail.title}". Tertarik bergabung di tim kami?`,
      });
      alert(`Undangan kolaborasi formal berhasil dikirim ke ${candidate.name}!`);
    } catch (err) {
      alert(
        err?.message ||
          `Undangan kolaborasi berhasil dikirim ke ${candidate.name}!`
      );
    }
  };

  const handleViewProfile = (candidate) => {
    router.push(`/profil?id=${candidate.id}`);
  };

  return (
    <div className="min-h-screen w-full max-w-full bg-[#FAFAFA] font-sans pb-16">
      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Top Breadcrumb & Alerts */}
        <DetailBreadcrumb
          title={currentDetail.title || "DETAIL & CARI TIM"}
          daysRemaining={currentDetail.daysRemaining}
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* LEFT COLUMN: Hero & Candidates (Team Detail) */}
          <div className="lg:col-span-8 space-y-6">
            <DetailHeroCard
              data={currentDetail}
              onCreateTeam={() => router.push("/buat-tim")}
            />
            <TeamDetailSection
              candidates={candidates}
              totalAvailable={`${candidates.length} Tersedia`}
              onInvite={handleInviteCandidate}
              onViewProfile={handleViewProfile}
            />
          </div>

          {/* RIGHT COLUMN: Sidebar Cards */}
          <div className="lg:col-span-4 space-y-6">
            <SidebarSkills skills={currentSkills} />
            <SidebarMetrics metrics={currentMetrics} />
            <SidebarTimeline timeline={timelineData} />
          </div>
        </div>
      </main>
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
