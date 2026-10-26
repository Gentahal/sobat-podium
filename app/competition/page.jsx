"use client";

import { useState, useEffect, useCallback } from "react";
import Navbar from "../../components/layout/Navbar";
import { competitions } from "../../data/competitionDetail";
import FilterChips from "../../components/ui/FilterChips";
import SkeletonCard from "../../components/ui/SkeletonCard";
import InlineErrorState from "../../components/ui/InlineErrorState";

import BentoCard from "../../components/competition/BentoCard";
import CompetitionCard from "../../components/competition/CompetitionCard";

import RequiredSkillsCard from "../../components/sidebar/RequiredSkillsCard";
import CurationMetricsCard from "../../components/sidebar/CurationMetridCard";
import Breadcrumb from "../../components/ui/Breadcrumb";

// COMPETITION PAGE
export default function CompetitionPage() {
  const [status, setStatus] = useState("loading");
  const [activeFilter, setActiveFilter] = useState("Semua");
  const [data, setData] = useState([]);

  const retry = useCallback(() => {
    setStatus("loading");
    setData([]);

    const timer = setTimeout(() => {
      const shouldSucceed = true;
      if (shouldSucceed) {
        setData(competitions);
        setStatus("loaded");
      } else {
        setStatus("error");
      }
    }, 1500);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    return retry();
  }, [retry]);

  const filteredCompetitions = data.filter((comp) => {
    if (activeFilter === "Semua") return true;
    if (activeFilter === "Mendesak < 3 Hari") return comp.urgent;
    if (activeFilter === "UI/UX & Desain")
      return comp.category === "UI/UX Design";
    if (activeFilter === "IT & Hackathon")
      return (
        comp.category === "Hackathon" || comp.category === "IT & Hackathon"
      );
    if (activeFilter === "Bisnis & KTI")
      return comp.category === "Business Case";
    if (activeFilter === "Gratis Pendaftaran") return true;
    return true;
  });

  // Limit 4 Card
  const limitedCompetitions = filteredCompetitions.slice(0, 4);

  return (
    <div className="min-h-screen w-full max-w-full bg-white text-[#0C0C20] font-sans">
      <Navbar
        active="lomba"
        onNavigate={(href) => (window.location.href = href)}
        inboxCount={3}
      />

      <main className="w-full max-w-full px-4 md:px-8 lg:px-12 py-4">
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
      <footer className="w-full max-w-full px-4 md:px-8 lg:px-12 py-6 mt-12 border-t border-[#E5E7EB]">
        <p className="text-xs text-[#6B7280] text-start">
          © 2026 SobatPodium. Platform Agregator Kompetisi Mahasiswa Indonesia
        </p>
      </footer>
    </div>
  );
}
