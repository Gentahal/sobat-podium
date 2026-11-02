"use client";

import React, { useState } from "react";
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

export default function BuatTimPage() {
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (message) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  const handlePublish = () => {
    showToast("🎉 Formasi tim berhasil dipublikasikan ke jaringan SobatPodium!");
  };

  const handleInviteCandidate = (name) => {
    showToast(`📩 Undangan instan berhasil dikirimkan ke ${name}!`);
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
            <RecruitmentForm />
          </div>

          {/* Right Column (Skills + Matching Candidates + Metrics) */}
          <div className="lg:col-span-5 flex flex-col gap-6 w-full">
            {/* Required Skill Tags Cloud */}
            <SkillSelection />

            {/* Candidate Matching Recommendations */}
            <CandidateRecommendations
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

