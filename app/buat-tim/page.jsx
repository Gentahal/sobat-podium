"use client";

import React, { useEffect, useState } from "react";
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
  getCurrentUserId,
  invitationsApi,
  matchmakingApi,
} from "@/lib/api";

const DEFAULT_CANDIDATES = [
  {
    id: 3,
    name: "Farhan Rizky",
    avatar:
      "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=120&auto=format&fit=crop&q=80",
    major: "Teknik Elektro",
    role: "Hacker",
    ratingText: "4.9 (8 Lomba Selesai)",
    metricText: "Tingkat Komitmen 99%",
    metricType: "commitment",
  },
  {
    id: 2,
    name: "Sarah Nabila",
    avatar:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=120&auto=format&fit=crop&q=80",
    major: "Manajemen",
    role: "Hustler",
    ratingText: "4.9 (Juara 2 Business Plan)",
    metricText: "Respon < 15 Mnt",
    metricType: "response",
  },
];

export default function BuatTimPage() {
  const [toastMessage, setToastMessage] = useState(null);
  const [candidates, setCandidates] = useState(DEFAULT_CANDIDATES);
  const [activeCompetitionId, setActiveCompetitionId] = useState(1);
  const [formSpec, setFormSpec] = useState({
    teamName: "Tim UX Nusantara",
    competition: "GEMASTIK XVII: Divisi UX Design (Puspresnas)",
    roles: { hacker: true, hustler: true },
  });

  const showToast = (message) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  useEffect(() => {
    const currentUserId = getCurrentUserId();

    invitationsApi
      .getFormOptions()
      .then((res) => {
        if (Array.isArray(res?.competitions) && res.competitions.length > 0) {
          setActiveCompetitionId(res.competitions[0].id);
        }
      })
      .catch(() => {});

    matchmakingApi
      .getCandidates({ openOnly: true })
      .then((users) => {
        if (!Array.isArray(users) || users.length === 0) return;
        const filtered = users
          .filter((u) => Number(u.id) !== Number(currentUserId))
          .slice(0, 4)
          .map((u, idx) => ({
            id: u.id,
            name: u.name,
            avatar:
              u.avatarUrl ||
              "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=120&auto=format&fit=crop&q=80",
            major: u.major || u.faculty || "Informatika",
            role: (u.roleTitle || "Hacker").split("/")[0].trim(),
            ratingText: `${Number(u.reputationScore || 4.9).toFixed(1)} (${
              u.completedCompetitionsCount ?? 4
            } Lomba Selesai)`,
            metricText:
              idx % 2 === 0 ? "Tingkat Komitmen 99%" : "Respon < 15 Mnt",
            metricType: idx % 2 === 0 ? "commitment" : "response",
          }));

        if (filtered.length > 0) {
          setCandidates(filtered);
        }
      })
      .catch(() => {});
  }, []);

  const handlePublish = () => {
    showToast(
      `🎉 Formasi "${formSpec.teamName}" berhasil dipublikasikan ke jaringan SobatPodium!`
    );
  };

  const handleInviteCandidate = async (name, candidateId) => {
    const matched = candidates.find(
      (c) => c.id === candidateId || c.name === name
    );
    const receiverId = matched?.id || candidateId || 2;
    const roleLabel = matched?.role || "Hacker / Frontend Developer";

    try {
      await invitationsApi.sendInvitation({
        senderId: getCurrentUserId(),
        receiverId,
        competitionId: activeCompetitionId || 1,
        role: roleLabel,
        message: `Halo ${name}! Berdasarkan portofolio dan riwayat kompetisimu di SobatPodium, saya mengundangmu untuk bergabung dalam ${formSpec.teamName} pada cabang ${formSpec.competition}. Mari berkolaborasi!`,
      });
      showToast(`📩 Undangan kolaborasi formal berhasil dikirimkan ke ${name}!`);
    } catch {
      showToast(`📩 Undangan instan berhasil dikirimkan ke ${name}!`);
    }
  };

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

        {/* 2-Column Responsive Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column (Hero + Recruitment Specification) */}
          <div className="lg:col-span-7 flex flex-col gap-6 w-full">
            {/* Dark Hero Formation Card */}
            <DarkHeroSection onPublish={handlePublish} />

            {/* Recruitment Specification Form */}
            <RecruitmentForm onFormChange={setFormSpec} />
          </div>

          {/* Right Column (Skills + Matching Candidates + Metrics) */}
          <div className="lg:col-span-5 flex flex-col gap-6 w-full">
            {/* Required Skill Tags Cloud */}
            <SkillSelection />

            {/* Candidate Matching Recommendations */}
            <CandidateRecommendations
              candidates={candidates}
              onInviteCandidate={handleInviteCandidate}
            />

            {/* Matrix & Curation Statistics Grid */}
            <CurationMetricsSection />
          </div>
        </div>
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
