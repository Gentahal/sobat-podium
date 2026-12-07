"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Navbar from "../../components/layout/Navbar";
import FilterChips from "../../components/ui/FilterChips";
import SkeletonCard from "../../components/ui/SkeletonCard";
import InlineErrorState from "../../components/ui/InlineErrorState";

import BentoCard from "../../components/competition/BentoCard";
import CompetitionCard from "../../components/competition/CompetitionCard";

import RequiredSkillsCard from "../../components/sidebar/RequiredSkillsCard";
import CurationMetricsCard from "../../components/sidebar/CurationMetridCard";
import Breadcrumb from "../../components/ui/Breadcrumb";
import { normalizeCompetition } from "@/lib/competition";
import {
  competitionsApi,
  isAuthenticated,
  isOrganizer,
  matchmakingApi,
  unwrapList,
} from "@/lib/api";
import { useAuth } from "@/lib/useAuth";

const PAGE_SIZE = 4;
const ALL_FILTER = "Semua";
const URGENT_FILTER = "Mendesak < 3 Hari";

// COMPETITION PAGE (US-03 Aggregator Feed)
export default function CompetitionPage() {
  const router = useRouter();
  const { user } = useAuth({ required: false });

  const [status, setStatus] = useState("loading");
  const [errorMessage, setErrorMessage] = useState("");
  const [activeFilter, setActiveFilter] = useState(ALL_FILTER);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState([]);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1, total: 0 });

  const [categories, setCategories] = useState({ total: 0, categories: [] });
  const [featured, setFeatured] = useState(null);
  const [urgentTotal, setUrgentTotal] = useState(null);
  const [openCandidatesTotal, setOpenCandidatesTotal] = useState(null);

  // Data pendukung: kategori chips, hero prioritas, metrik
  useEffect(() => {
    competitionsApi
      .getCategories()
      .then((res) => setCategories(res || { total: 0, categories: [] }))
      .catch(() => {});

    competitionsApi
      .getAll({ limit: 1 })
      .then((res) => setFeatured(unwrapList(res).data[0] || null))
      .catch(() => {});

    competitionsApi
      .getAll({ urgentOnly: true, limit: 1 })
      .then((res) => setUrgentTotal(unwrapList(res).meta.total))
      .catch(() => {});

    if (isAuthenticated()) {
      matchmakingApi
        .getCandidates({ openOnly: true, limit: 1 })
        .then((res) => setOpenCandidatesTotal(unwrapList(res).meta.total))
        .catch(() => {});
    }
  }, []);

  const fetchCompetitions = useCallback(
    (checkMounted = () => true) => {
      const filters = { page, limit: PAGE_SIZE, search: search || undefined };
      if (activeFilter === URGENT_FILTER) filters.urgentOnly = true;
      else if (activeFilter !== ALL_FILTER) filters.category = activeFilter;

      return competitionsApi
        .getAll(filters)
        .then((res) => {
          if (!checkMounted()) return;
          const { data: list, meta: listMeta } = unwrapList(res);
          setData(list.map(normalizeCompetition));
          setMeta(listMeta);
          setStatus("loaded");
        })
        .catch((err) => {
          if (!checkMounted()) return;
          setErrorMessage(err?.message || "");
          setStatus("error");
        });
    },
    [activeFilter, search, page]
  );

  const retry = useCallback(() => {
    setStatus("loading");
    fetchCompetitions();
  }, [fetchCompetitions]);

  useEffect(() => {
    let isMounted = true;
    fetchCompetitions(() => isMounted);
    return () => {
      isMounted = false;
    };
  }, [fetchCompetitions]);

  const changeFilter = (filter) => {
    setStatus("loading");
    setActiveFilter(filter);
    setPage(1);
  };

  const changeSearch = (value) => {
    setStatus("loading");
    setSearch(value);
    setPage(1);
  };

  const changePage = (nextPage) => {
    setStatus("loading");
    setPage(nextPage);
  };

  const categoryNames = categories.categories
    .map((c) => c.name)
    .filter((name) => name !== ALL_FILTER);
  const chipOptions = [ALL_FILTER, URGENT_FILTER, ...categoryNames];
  const chipCounts = Object.fromEntries(
    categories.categories.map((c) => [c.name, c.count])
  );
  if (typeof urgentTotal === "number") chipCounts[URGENT_FILTER] = urgentTotal;

  const metricValues = {
    "Lomba Aktif Terverifikasi": String(categories.total ?? "-"),
    "Tutup Minggu Ini (High Urgency)":
      typeof urgentTotal === "number" ? String(urgentTotal) : "-",
  };

  return (
    <div className="min-h-screen w-full max-w-full bg-white text-[#0C0C20] font-sans">
      <Navbar active="competition" />

      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Breadcrumb label="Lomba" />
          {user && (
            <div className="flex items-center gap-2">
              <Link
                href="/competition/tersimpan"
                className="bg-white border border-[#E5E7EB] text-[#0C0C20] hover:border-[#D89201] text-xs font-bold px-4 py-2 rounded-full transition-colors"
              >
                🔖 Lomba Tersimpan
              </Link>
              {isOrganizer(user) && (
                <Link
                  href="/competition/kelola"
                  className="bg-[#0C0C20] hover:bg-[#D89201] text-white text-xs font-bold px-4 py-2 rounded-full transition-colors"
                >
                  🏛️ Kelola Lomba
                </Link>
              )}
            </div>
          )}
        </div>

        {/* Quick Filter Chips */}
        <div className="mt-5 mb-6">
          <FilterChips
            activeFilter={activeFilter}
            onFilterChange={changeFilter}
            options={chipOptions}
            counts={chipCounts}
          />
          {search && (
            <div className="mt-2 inline-flex items-center gap-2 text-xs font-semibold bg-[#FFFBEB] border border-[#fde68a] text-[#7A5200] px-3 py-1.5 rounded-full">
              Pencarian: &ldquo;{search}&rdquo;
              <button
                type="button"
                onClick={() => changeSearch("")}
                className="text-[#DC2626] cursor-pointer"
                aria-label="Hapus pencarian"
              >
                ✕
              </button>
            </div>
          )}
        </div>

        {/* Main Layout Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Hero & Mading Digital */}
          <div className="lg:col-span-8 space-y-6">
            <BentoCard
              competition={featured}
              interestedCount={openCandidatesTotal}
            />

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
                  Menampilkan {data.length} dari {meta.total} Lomba
                </p>
              )}
            </div>

            {/* MADING DIGITAL AKTIF GRID */}
            <section
              className="grid grid-cols-1 md:grid-cols-2 gap-5"
              aria-label="Mading Digital Aktif"
            >
              {status === "loading" &&
                Array.from({ length: PAGE_SIZE }).map((_, i) => (
                  <SkeletonCard key={i} />
                ))}

              {status === "error" && (
                <InlineErrorState onRetry={retry} message={errorMessage} />
              )}

              {status === "loaded" &&
                data.length > 0 &&
                data.map((competition) => (
                  <CompetitionCard
                    key={competition.id}
                    competition={competition}
                  />
                ))}

              {status === "loaded" && data.length === 0 && (
                <div className="col-span-1 md:col-span-2 text-center py-16 bg-white rounded-2xl border border-[#E5E7EB] shadow-sm">
                  <span className="text-4xl mb-4 block">🔍</span>
                  <h3 className="text-lg font-bold text-[#0C0C20] mb-2">
                    Tidak Ada Lomba Ditemukan
                  </h3>
                  <p className="text-sm text-[#6B7280] mb-6">
                    Tidak ada lomba yang cocok dengan filter yang dipilih.
                  </p>
                  <button
                    onClick={() => {
                      changeFilter(ALL_FILTER);
                      setSearch("");
                    }}
                    className="bg-[#D89201] hover:bg-[#FEC008] text-[#0C0C20] font-bold py-2.5 px-6 rounded-full text-sm transition-colors cursor-pointer"
                  >
                    Reset Filter
                  </button>
                </div>
              )}
            </section>

            {/* Pagination */}
            {status === "loaded" && meta.totalPages > 1 && (
              <div className="flex items-center justify-between gap-3 bg-white rounded-2xl p-4 border border-[#E5E7EB] shadow-sm">
                <span className="text-xs text-[#6B7280] font-medium">
                  Halaman <strong className="text-[#0C0C20]">{meta.page}</strong> dari{" "}
                  <strong className="text-[#0C0C20]">{meta.totalPages}</strong>
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => changePage(page - 1)}
                    className="w-8 h-8 rounded-lg border border-gray-200 flex items-center justify-center text-gray-700 hover:bg-gray-50 disabled:opacity-40 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  {Array.from({ length: meta.totalPages }, (_, i) => i + 1).map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => changePage(n)}
                      className={`w-8 h-8 rounded-lg text-xs flex items-center justify-center cursor-pointer ${
                        n === page
                          ? "bg-[#D89201] text-[#0C0C20] font-bold"
                          : "border border-gray-200 text-gray-700 font-medium hover:bg-gray-50"
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                  <button
                    type="button"
                    disabled={page >= meta.totalPages}
                    onClick={() => changePage(page + 1)}
                    className="w-8 h-8 rounded-lg border border-gray-200 flex items-center justify-center text-gray-700 hover:bg-gray-50 disabled:opacity-40 cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Sidebar */}
          <div className="lg:col-span-4 space-y-6">
            <RequiredSkillsCard
              activeSkill={search}
              onSkillClick={(skill) => changeSearch(search === skill ? "" : skill)}
            />
            <CurationMetricsCard
              status={status}
              values={metricValues}
              onExplore={() => router.push("/matchmaking")}
            />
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
