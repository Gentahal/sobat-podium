"use client";

import { useState } from "react";
import TeamHeader from "../molecules/TeamHeader";
import MemberCard from "../molecules/MemberCard";
import TeamPagination from "../molecules/TeamPagination";

export default function TeamDetailSection({
  candidates = [],
  title = "Mahasiswa Siap Diajak",
  totalAvailable = "18 Tersedia",
  totalCount = 320,
  onInvite,
  onViewProfile,
}) {
  const [activeFilter, setActiveFilter] = useState("Semua");
  const filters = ["Semua", "Hipster", "Hacker", "Hustler"];

  const filteredCandidates = candidates.filter((cand) => {
    if (activeFilter === "Semua") return true;
    return cand.role?.toLowerCase().includes(activeFilter.toLowerCase());
  });

  return (
    <section className="mt-8">
      {/* Molecule: Header with Title, Badge & Filter Tabs */}
      <TeamHeader
        title={title}
        totalAvailable={totalAvailable}
        filters={filters}
        activeFilter={activeFilter}
        onFilterChange={setActiveFilter}
      />

      {/* Grid of MemberCard Molecules */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
        {filteredCandidates.map((cand) => (
          <MemberCard
            key={cand.id}
            candidate={cand}
            onInvite={onInvite}
            onViewProfile={onViewProfile}
          />
        ))}
      </div>

      {/* Molecule: Pagination Footer */}
      <TeamPagination
        currentCount={filteredCandidates.length}
        totalCount={totalCount}
      />
    </section>
  );
}
