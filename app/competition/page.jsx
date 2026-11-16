"use client";

import { useState, useEffect, useCallback } from "react";
import Navbar from "../../components/layout/Navbar";
import { competitions as fallbackCompetitions } from "../../data/competitionDetail";
import FilterChips from "../../components/ui/FilterChips";
import SkeletonCard from "../../components/ui/SkeletonCard";
import InlineErrorState from "../../components/ui/InlineErrorState";

import BentoCard from "../../components/competition/BentoCard";
import CompetitionCard from "../../components/competition/CompetitionCard";

import RequiredSkillsCard from "../../components/sidebar/RequiredSkillsCard";
import CurationMetricsCard from "../../components/sidebar/CurationMetridCard";
import Breadcrumb from "../../components/ui/Breadcrumb";
import { competitionsApi } from "@/lib/api";

function normalizeCompetition(item, idx) {
  const daysLeft =
    typeof item.daysRemaining === "number"
      ? item.daysRemaining
      : item.daysLeft ?? 5;

  return {
    ...item,
    id: item.id ?? idx + 1,
    category: item.category || "Inovasi Digital",
    title: item.title,
    organizer: item.organizer,
    daysLeft,
    urgent: Boolean(item.isUrgent ?? daysLeft <= 3),
    rolesNeeded:
      Array.isArray(item.rolesNeeded) && item.rolesNeeded.length > 0
        ? item.rolesNeeded
        : Array.isArray(item.requiredSkills) && item.requiredSkills.length > 0
        ? item.requiredSkills.slice(0, 3)
        : ["Hipster (UI/UX)", "Hacker (Web Dev)", "Hustler (Bisnis)"],
    takPoints: item.takPoints ?? 30,
    prize: item.prize || item.prizePool || "Rp 20 Jt",
  };
}

// COMPETITION PAGE
export default function CompetitionPage() {
  const [status, setStatus] = useState("loading");
  const [activeFilter, setActiveFilter] = useState("Semua");
  const [data, setData] = useState([]);

  const fetchCompetitions = useCallback((checkMounted = () => true) => {
    competitionsApi
      .getAll()
      .then((res) => {
        if (!checkMounted()) return;
        if (Array.isArray(res) && res.length > 0) {
          setData(res.map(normalizeCompetition));
        } else {
          setData(fallbackCompetitions.map(normalizeCompetition));
        }
        setStatus("loaded");
      })
      .catch(() => {
        if (!checkMounted()) return;
        // Fallback ke data lokal apabila backend belum dinyalakan
        setData(fallbackCompetitions.map(normalizeCompetition));
        setStatus("loaded");
      });
  }, []);

  const retry = useCallback(() => {
    setStatus("loading");
    setData([]);
    fetchCompetitions();
  }, [fetchCompetitions]);

  useEffect(() => {
    let isMounted = true;
    fetchCompetitions(() => isMounted);
    return () => {
      isMounted = false;
    };
  }, [fetchCompetitions]);

  const filteredCompetitions = data.filter((comp) => {
    const catLower = (comp.category || "").toLowerCase();
    if (activeFilter === "Semua") return true;
    if (activeFilter === "Mendesak < 3 Hari")
      return comp.urgent || comp.daysLeft <= 3;
    if (activeFilter === "UI/UX & Desain")
      return catLower.includes("ui/ux") || catLower.includes("desain");
    if (activeFilter === "IT & Hackathon")
      return ["hackathon", "software", "data", "it"].some((k) =>
        catLower.includes(k)
      );
    if (activeFilter === "Bisnis & KTI")
      return ["business", "bisnis", "kti"].some((k) => catLower.includes(k));
    if (activeFilter === "Gratis Pendaftaran") return true;
    return true;
  });

  // Limit 4 Card
  const limitedCompetitions = filteredCompetitions.slice(0, 4);

  return (
    <div className="min-h-screen w-full max-w-full bg-white text-[#0C0C20] font-sans">
      <Navbar active="competition" />

      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <Breadcrumb label="Lomba" />

        {/* Quick Filter Chips */}
        <div className="mt-5 mb-6">
          <FilterChips
            activeFilter={activeFilter}
            onFilterChange={setActiveFilter}
          />
        </div>

        {/* Main Layout Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Hero & Mading Digital */}
          <div className="lg:col-span-8 space-y-6">
            <BentoCard />

            {/* Header Mading Digital */}
            <div className="flex flex-wrap justify-between items-end mt-8 mb-2 gap-4">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#D89201]"></span>
                Mading Digital Aktif
              </h2>

              {/* Contextual Status Indicators */}
              {status === "loading" && (
                <span className="text-xs text-[#D89201] font-medium flex items-center gap-1.5 bg-[#FFFbeb] px-3 py-1 rounded-full border border-[#fde68a]">
                  <span className="size-2 rounded-full bg-[#D89201] animate-pulse"></span>
                  Memuat Kompetisi...
                </span>
              )}
              {status === "error" && (
                <span className="text-xs text-[#DC2626] font-medium flex items-center gap-1.5 bg-[#FEE2E2] px-3 py-1 rounded-full border border-[#fca5a5]">
                  <span className="size-2 rounded-full bg-[#DC2626]"></span>
                  Gagal Terhubung
                </span>
              )}
              {status === "loaded" && (
                <p className="text-sm text-[#6B7280] font-medium">
                  Menampilkan {limitedCompetitions.length} dari {data.length}{" "}
                  Lomba
                </p>
              )}
            </div>

            {/* MADING DIGITAL AKTIF GRID */}
            <section
              className="grid grid-cols-1 md:grid-cols-2 gap-5"
              aria-label="Mading Digital Aktif"
            >
              {status === "loading" &&
                Array.from({ length: 4 }).map((_, i) => (
                  <SkeletonCard key={i} />
                ))}

              {status === "error" && <InlineErrorState onRetry={retry} />}

              {status === "loaded" &&
                limitedCompetitions.length > 0 &&
                limitedCompetitions.map((competition) => (
                  <CompetitionCard
                    key={competition.id}
                    competition={competition}
                  />
                ))}

              {status === "loaded" && limitedCompetitions.length === 0 && (
                <div className="col-span-1 md:col-span-2 text-center py-16 bg-white rounded-2xl border border-[#E5E7EB] shadow-sm">
                  <span className="text-4xl mb-4 block">🔍</span>
                  <h3 className="text-lg font-bold text-[#0C0C20] mb-2">
                    Tidak Ada Lomba Ditemukan
                  </h3>
                  <p className="text-sm text-[#6B7280] mb-6">
                    Tidak ada lomba yang cocok dengan filter yang dipilih.
                  </p>
                  <button
                    onClick={() => setActiveFilter("Semua")}
                    className="bg-[#D89201] hover:bg-[#FEC008] text-[#0C0C20] font-bold py-2.5 px-6 rounded-full text-sm transition-colors cursor-pointer"
                  >
                    Reset Filter
                  </button>
                </div>
              )}
            </section>
          </div>

          {/* Right Column: Sidebar */}
          <div className="lg:col-span-4 space-y-6">
            <RequiredSkillsCard />
            <CurationMetricsCard status={status} />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 mt-12 border-t border-[#E5E7EB]">
        <p className="text-xs text-[#6B7280] text-start">
          © 2026 SobatPodium. Platform Agregator Kompetisi Mahasiswa Indonesia
        </p>
      </footer>
    </div>
  );
}
