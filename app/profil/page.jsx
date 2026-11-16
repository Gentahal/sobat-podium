"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import { getCurrentUserId, profilApi, reviewsApi } from "@/lib/api";

const ASSET = "/assets/sobatpodium/";

const defaultSkills = [
  "UI/UX Design",
  "Figma Auto-Layout",
  "Design System",
  "Prototyping High-Fi",
  "User Research",
  "Frontend Basic (Tailwind)",
  "Usability Testing",
];

const defaultCompetitions = [
  ["🥇", "Juara 1 UX Challenge GEMASTIK XVI", "2023", "Puspresnas", "NusantaraTech"],
  ["🥈", "Juara 2 Business Case Competition ITB", "2024", "SBM ITB", "Equinox Consulting"],
  ["🏅", "Finalis Hackathon Compfest 16", "2024", "Universitas Indonesia", "CodePodium"],
];

const defaultReviews = [
  {
    id: 1,
    name: "Sarah Nabila",
    role: "Hustler • The 15th National Case ITB",
    rating: "5.0",
    text: "Dani sangat bertanggung jawab menyelesaikan prototipe sebelum deadline. Komunikasi lancar dan tanggap saat tim membutuhkan bantuan.",
    tags: ["Tepat Waktu", "Kualitas Tinggi"],
  },
  {
    id: 2,
    name: "Farhan Rizky",
    role: "Hacker • Compfest 16",
    rating: "4.9",
    text: "Design system rapi dan mempermudah slicing ke React dan Tailwind. Auto layout konsisten serta token warna jelas.",
    tags: ["Inisiatif", "Komunikatif"],
  },
];

function Card({ title, children, className = "" }) {
  return (
    <section
      className={`rounded-3xl border border-gray-200 bg-white p-6 shadow-sm ${className}`}
    >
      <h2 className="mb-5 text-lg font-semibold">{title}</h2>
      {children}
    </section>
  );
}

export default function ProfilePage() {
  const [profile, setProfile] = useState({
    id: 1,
    name: "Daniartha Wiku",
    nim: "103022400119",
    faculty: "Fakultas Industri Kreatif (FIK)",
    major: "Desain Komunikasi Visual (DKV)",
    roleTitle: "Hipster (Lead UI/UX)",
    bio: "Fokus pada Product Interface, Design System skalabel, dan riset pengguna berbasis empati. Berpengalaman 3x hackathon nasional tanpa pernah mangkir saat deadline sprint.",
    avatarUrl: `${ASSET}profile-3.png`,
    openToCollaborate: true,
    reputationScore: 4.9,
    completedCompetitionsCount: 8,
    skills: defaultSkills,
    portfolioLinks: {
      behance: "https://behance.net/daniartha",
      github: "https://github.com/daniartha",
      linkedin: "https://linkedin.com/in/daniartha",
      website: "https://dribbble.com/daniartha",
    },
    activeCollaborations: [],
  });

  const [reviews, setReviews] = useState(defaultReviews);

  useEffect(() => {
    const params =
      typeof window !== "undefined"
        ? new URLSearchParams(window.location.search)
        : null;
    const queryId = Number(params?.get("id"));
    const targetUserId =
      Number.isFinite(queryId) && queryId > 0 ? queryId : getCurrentUserId();

    profilApi
      .getProfile(targetUserId)
      .then((data) => {
        if (!data) return;
        setProfile((prev) => ({
          ...prev,
          id: data.id ?? prev.id,
          name: data.name || prev.name,
          nim: data.nim || prev.nim,
          faculty: data.faculty || prev.faculty,
          major: data.major || prev.major,
          roleTitle: data.roleTitle || prev.roleTitle,
          bio: data.bio || prev.bio,
          avatarUrl: data.avatarUrl || prev.avatarUrl,
          openToCollaborate: Boolean(data.openToCollaborate ?? true),
          reputationScore: Number(data.reputationScore || prev.reputationScore),
          completedCompetitionsCount:
            data.completedCompetitionsCount ?? prev.completedCompetitionsCount,
          skills:
            Array.isArray(data.skills) && data.skills.length > 0
              ? data.skills
              : prev.skills,
          portfolioLinks:
            data.portfolioLinks && Object.keys(data.portfolioLinks).length > 0
              ? { ...prev.portfolioLinks, ...data.portfolioLinks }
              : prev.portfolioLinks,
          activeCollaborations: Array.isArray(data.activeCollaborations)
            ? data.activeCollaborations
            : [],
        }));

        if (Array.isArray(data.peerReviews) && data.peerReviews.length > 0) {
          setReviews(
            data.peerReviews.map((r) => ({
              id: r.id,
              name: r.reviewerName || "Rekan Kolaborasi",
              role: `${r.roleInTeam || "Kolaborator"} • ${
                r.competitionTitle || "Kompetisi Nasional"
              }`,
              rating: Number(r.rating || 5).toFixed(1),
              text: r.comment,
              tags: ["Terverifikasi Rapor", "Anti Free-Rider"],
            }))
          );
        }
      })
      .catch(() => {});

    reviewsApi
      .getByUser(targetUserId)
      .then((res) => {
        if (Array.isArray(res?.reviews) && res.reviews.length > 0) {
          setReviews(
            res.reviews.map((r) => ({
              id: r.id,
              name: r.reviewer?.name || "Rekan Tim",
              role: `${r.roleInTeam || "Anggota Tim"} • ${
                r.competition?.title || "Kompetisi Nasional"
              }`,
              rating: Number(r.rating || 5).toFixed(1),
              text: r.comment,
              tags: ["Terverifikasi Rapor", "Bebas Free-Rider"],
            }))
          );
        }
      })
      .catch(() => {});
  }, []);

  const reputation = [
    ["★", `${Number(profile.reputationScore).toFixed(1)} / 5.0`, "Bebas Free-Rider Certified"],
    ["🏆", `${profile.completedCompetitionsCount} Lomba`, "Selesai & Naik Podium"],
    ["🏅", "120+ Poin", "Akumulasi TAK / SKPI Kampus"],
    ["◷", "98%", "Tingkat Komitmen & On-Time"],
  ];

  const portfolios = [
    ["Bē", "Behance Case Studies", profile.portfolioLinks?.behance || "https://behance.net/daniartha"],
    ["</>", "GitHub Repository", profile.portfolioLinks?.github || "https://github.com/daniartha"],
    ["in", "LinkedIn Profil Resmi", profile.portfolioLinks?.linkedin || "https://linkedin.com/in/daniartha"],
    ["◉", "Website / Dribbble", profile.portfolioLinks?.website || "https://dribbble.com/daniartha"],
  ].filter(([, , url]) => Boolean(url));

  const dynamicCompetitions =
    profile.activeCollaborations?.length > 0
      ? [
          ...profile.activeCollaborations.map((collab) => [
            "🚀",
            collab.competitionTitle,
            "Aktif",
            collab.competitionCategory || "Kompetisi Nasional",
            collab.role || "Tim Kolaborasi",
          ]),
          ...defaultCompetitions,
        ]
      : defaultCompetitions;

  return (
    <div className="flex min-h-screen flex-col bg-[#F8F9FA] text-[#0C0C20]">
      <Navbar active="profil" />

      <main className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <p className="mb-6 text-sm font-semibold text-[#D89201]">
          PROFIL KAMU ›
        </p>

        <div className="grid items-start gap-5 md:grid-cols-2 xl:grid-cols-12">
          {/* Identitas mahasiswa */}
          <section className="rounded-3xl bg-[#2E2E44] p-6 text-white shadow-lg xl:col-span-5">
            <div className="mb-6 flex flex-wrap items-center gap-2 text-[11px] text-gray-300">
              <span className="rounded-full bg-white/15 px-3 py-1 text-[#FEDC8A]">
                VERIFIED
              </span>
              NIM: {profile.nim} • {profile.major || profile.faculty}
            </div>

            <div className="flex items-center gap-4">
              <div className="relative shrink-0">
                <img
                  src={profile.avatarUrl}
                  alt={profile.name}
                  className="h-20 w-20 rounded-xl object-cover bg-white/10"
                />
                <span
                  className={`absolute -bottom-1 -right-1 h-5 w-5 rounded-full border-4 border-[#2E2E44] ${
                    profile.openToCollaborate ? "bg-emerald-500" : "bg-gray-400"
                  }`}
                />
              </div>

              <div>
                <h1 className="text-2xl font-bold">{profile.name}</h1>
                <p className="mt-2 inline-block rounded-full bg-[#D89201]/20 px-3 py-1 text-xs text-[#FEDC8A]">
                  {profile.roleTitle}
                </p>
                <p className="mt-2 text-xs text-gray-300">
                  {profile.major} • {profile.faculty}
                </p>
              </div>
            </div>

            <p className="my-6 text-sm leading-6 text-gray-300">
              {profile.bio}
            </p>

            <Link
              href="/profil/edit"
              className="block rounded-full bg-[#D89201] px-6 py-3 text-center text-sm font-semibold text-[#0C0C20] hover:bg-[#FEC008]"
            >
              Kustomisasi Profil
            </Link>
          </section>

          {/* Keahlian */}
          <Card title="Keahlian Unggulan" className="xl:col-span-4">
            <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs text-emerald-700">
              96% Terverifikasi
            </span>

            <p className="mt-4 text-xs leading-5 text-gray-500">
              Dinilai melalui peer-review tugas kompetisi riil dan validasi
              portofolio Figma link.
            </p>

            <div className="my-6 flex flex-wrap gap-2">
              {profile.skills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-full bg-[#FFDF94] px-3 py-2 text-xs font-medium"
                >
                  {skill}
                </span>
              ))}
            </div>

            <div className="border-t border-gray-200 pt-4">
              <div className="mb-2 flex justify-between gap-2 text-[11px]">
                <span className="text-gray-500">
                  Kesiapan Slicing / Tech-Handoff
                </span>
                <span className="font-semibold text-[#8B5B00]">
                  Tinggi (88%)
                </span>
              </div>
              <div className="h-2 rounded-full bg-gray-100">
                <div className="h-full w-[88%] rounded-full bg-[#D89201]" />
              </div>
            </div>
          </Card>

          {/* Reputasi */}
          <Card
            title="Rapor Reputasi"
            className="xl:col-span-3 xl:col-start-10 xl:row-span-2 xl:row-start-1"
          >
            <div className="space-y-4">
              {reputation.map(([icon, value, label]) => (
                <div
                  key={label}
                  className="flex items-center gap-3 rounded-2xl border border-gray-200 bg-[#F7F8FA] p-4"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-xl text-[#D89201]">
                    {icon}
                  </span>
                  <div>
                    <p className="text-xl font-bold">{value}</p>
                    <p className="mt-1 text-[10px] leading-4 text-gray-500">
                      {label}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-5 flex justify-between border-t border-gray-200 pt-4 text-[10px]">
              <span className="text-gray-500">Diaudit oleh sistem AI Podia</span>
              <span className="text-emerald-600">✓ Aman</span>
            </div>
          </Card>

          {/* Portofolio */}
          <Card title="Portofolio Terverifikasi" className="xl:col-span-4">
            <p className="mb-4 text-xs leading-5 text-gray-500">
              Tautan portofolio dan karya mahasiswa.
            </p>

            <div className="space-y-3">
              {portfolios.map(([icon, title, url]) => (
                <a
                  key={title}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 rounded-xl border border-gray-200 bg-gray-50 p-3 hover:border-[#D89201]"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#0C0C20] text-xs font-bold text-white">
                    {icon}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold">{title}</p>
                    <p className="break-all text-[10px] text-gray-500">
                      {String(url).replace(/^https?:\/\//, "")}
                    </p>
                  </div>
                  <span className="text-emerald-500">✓</span>
                </a>
              ))}
            </div>
          </Card>

          {/* Riwayat kompetisi */}
          <Card title="Riwayat Podium & Kompetisi" className="xl:col-span-5">
            <div className="space-y-3">
              {dynamicCompetitions.map(([medal, title, year, organizer, team]) => (
                <article
                  key={`${title}-${year}`}
                  className="rounded-2xl border border-gray-200 bg-gray-50 p-4"
                >
                  <div className="flex items-start gap-2">
                    <span>{medal}</span>
                    <h3 className="flex-1 text-xs font-semibold leading-5">
                      {title}
                    </h3>
                    <span className="text-[10px] text-gray-500">{year}</span>
                  </div>
                  <p className="my-2 text-xs text-gray-500">{organizer}</p>
                  <span className="inline-block rounded-full bg-[#FFDF94] px-3 py-1 text-[10px]">
                    Tim: {team}
                  </span>
                </article>
              ))}
            </div>
          </Card>

          {/* Ulasan rekan tim */}
          <Card
            title="Rapor Kolaborasi (Peer Review) — Anti Free-Rider"
            className="md:col-span-2 xl:col-span-12"
          >
            <p className="mb-5 text-sm text-gray-500">
              Ulasan rekan satu tim setelah kompetisi selesai.
            </p>

            <div className="grid gap-5 md:grid-cols-2">
              {reviews.map((review) => (
                <article
                  key={review.id || review.name}
                  className="rounded-2xl border border-gray-200 bg-gray-50 p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-bold">{review.name}</h3>
                      <p className="mt-1 text-xs text-gray-500">{review.role}</p>
                    </div>
                    <span className="text-sm font-semibold text-[#D89201]">
                      ★ {review.rating}
                    </span>
                  </div>

                  <p className="my-5 text-sm leading-6">{review.text}</p>

                  <div className="flex flex-wrap gap-2">
                    {review.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-emerald-100 px-3 py-1 text-xs text-emerald-700"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </Card>
        </div>
      </main>

      <footer className="mt-auto border-t border-gray-200 bg-white px-6 py-6 text-center text-xs text-gray-500">
        © 2026 SobatPodium. Platform Agregator Kompetisi Mahasiswa Indonesia.
      </footer>
    </div>
  );
}
