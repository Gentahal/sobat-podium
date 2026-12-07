"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ChevronRight, BookmarkX } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import CompetitionCard from "@/components/competition/CompetitionCard";
import SkeletonCard from "@/components/ui/SkeletonCard";
import { competitionsApi } from "@/lib/api";
import { normalizeCompetition } from "@/lib/competition";
import { useAuth } from "@/lib/useAuth";

// Lomba Tersimpan / Bookmark (US-03 — GET /lomba/saved)
export default function SavedCompetitionsPage() {
  const { ready } = useAuth();
  const [status, setStatus] = useState("loading");
  const [errorMessage, setErrorMessage] = useState("");
  const [items, setItems] = useState([]);
  const [removingId, setRemovingId] = useState(null);

  const load = useCallback(() => {
    return competitionsApi
      .getSaved()
      .then((res) => {
        setItems((Array.isArray(res) ? res : []).map(normalizeCompetition));
        setStatus("loaded");
      })
      .catch((err) => {
        setErrorMessage(err?.message || "Gagal memuat lomba tersimpan.");
        setStatus("error");
      });
  }, []);

  useEffect(() => {
    if (ready) load();
  }, [ready, load]);

  const handleUnsave = async (id) => {
    setRemovingId(id);
    try {
      await competitionsApi.unsave(id);
      setItems((prev) => prev.filter((c) => c.id !== id));
    } catch (err) {
      alert(err?.message || "Gagal menghapus lomba tersimpan.");
    } finally {
      setRemovingId(null);
    }
  };

  const activeItems = items.filter((c) => !c.isExpired);
  const expiredItems = items.filter((c) => c.isExpired);

  const renderGrid = (list) => (
    <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
      {list.map((competition) => (
        <div key={competition.id} className="flex flex-col gap-2">
          <CompetitionCard competition={competition} />
          <button
            type="button"
            onClick={() => handleUnsave(competition.id)}
            disabled={removingId === competition.id}
            className="inline-flex items-center justify-center gap-1.5 text-xs font-bold text-[#DC2626] border border-red-200 bg-white hover:bg-red-50 rounded-full py-2.5 transition-colors cursor-pointer disabled:opacity-60"
          >
            <BookmarkX className="w-3.5 h-3.5" />
            {removingId === competition.id ? "Menghapus..." : "Hapus dari Tersimpan"}
          </button>
        </div>
      ))}
    </section>
  );

  return (
    <div className="min-h-screen w-full max-w-full bg-white text-[#0C0C20] font-sans flex flex-col">
      <Navbar active="competition" />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1 text-sm font-bold uppercase"
        >
          <Link href="/competition" className="text-[#6B7280] hover:text-[#D89201]">
            Lomba
          </Link>
          <ChevronRight className="w-4 h-4 text-[#6B7280]" />
          <span className="text-[#D89201]">Tersimpan</span>
          <ChevronRight className="w-4 h-4 text-[#D89201]" />
        </nav>

        <div className="flex flex-wrap justify-between items-end mt-6 mb-5 gap-4">
          <h1 className="text-xl font-bold flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#D89201]"></span>
            Lomba Tersimpan
          </h1>
          {status === "loaded" && (
            <p className="text-sm text-[#6B7280] font-medium">
              {activeItems.length} aktif • {expiredItems.length} sudah ditutup
            </p>
          )}
        </div>

        {status === "loading" && (
          <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {Array.from({ length: 3 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </section>
        )}

        {status === "error" && (
          <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-600 text-sm flex items-center justify-between gap-3">
            <span>⚠️ {errorMessage}</span>
            <button
              type="button"
              onClick={() => {
                setStatus("loading");
                load();
              }}
              className="font-bold underline cursor-pointer"
            >
              Coba Lagi
            </button>
          </div>
        )}

        {status === "loaded" && items.length === 0 && (
          <div className="text-center py-16 bg-white rounded-2xl border border-[#E5E7EB] shadow-sm">
            <span className="text-4xl mb-4 block">🔖</span>
            <h3 className="text-lg font-bold text-[#0C0C20] mb-2">
              Belum Ada Lomba Tersimpan
            </h3>
            <p className="text-sm text-[#6B7280] mb-6">
              Simpan lomba incaranmu dari halaman detail agar mudah dipantau deadline-nya.
            </p>
            <Link
              href="/competition"
              className="bg-[#D89201] hover:bg-[#FEC008] text-[#0C0C20] font-bold py-2.5 px-6 rounded-full text-sm transition-colors"
            >
              Eksplor Lomba Sekarang
            </Link>
          </div>
        )}

        {status === "loaded" && activeItems.length > 0 && renderGrid(activeItems)}

        {status === "loaded" && expiredItems.length > 0 && (
          <div className="mt-10">
            <h2 className="text-sm font-bold text-[#6B7280] uppercase tracking-wider mb-4">
              Sudah Ditutup
            </h2>
            <div className="opacity-70">{renderGrid(expiredItems)}</div>
          </div>
        )}
      </main>

      <footer className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 mt-12 border-t border-[#E5E7EB]">
        <p className="text-xs text-[#6B7280] text-start">
          © 2026 SobatPodium. Platform Agregator Kompetisi Mahasiswa Indonesia
        </p>
      </footer>
    </div>
  );
}
