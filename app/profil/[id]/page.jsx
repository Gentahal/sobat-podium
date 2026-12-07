"use client";

import { Suspense } from "react";
import { useParams } from "next/navigation";
import ProfileView from "@/components/profile/ProfileView";

function PublicProfileContent() {
  const { id } = useParams();
  return <ProfileView key={id} userId={id} />;
}

// Profil publik mahasiswa (US-04 — GET /api/profil/:id)
export default function PublicProfilePage() {
  return (
    <Suspense
      fallback={<div className="min-h-screen bg-[#F8F9FA]" aria-busy="true" />}
    >
      <PublicProfileContent />
    </Suspense>
  );
}
