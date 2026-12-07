"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "@/components/layout/Navbar";
import { getFieldErrors, profilApi } from "@/lib/api";
import { useAuth } from "@/lib/useAuth";

const roles = [
  ["🎨", "Hipster (Lead UI/UX)", "Desain, Interaksi, User Research"],
  ["💻", "Hacker (Teknis)", "Frontend, Backend, AI / Data Science"],
  ["📊", "Hustler (Bisnis & Pitch)", "Pitching, Business Model, Finance"],
];

const roleGroup = (title = "") => title.split(/[\s/(]/)[0].toLowerCase();

const inputClass =
  "mt-1 w-full rounded-xl border border-white/10 bg-[#16152F] px-3 py-2 text-sm text-white outline-none focus:border-[#D89201]";

function Card({ title, children }) {
  return (
    <section className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm">
      <h2 className="mb-4 text-lg font-semibold">{title}</h2>
      {children}
    </section>
  );
}

function FieldError({ message }) {
  if (!message) return null;
  return <span className="mt-1 block text-[11px] text-red-400">{message}</span>;
}

export default function EditProfilePage() {
  const router = useRouter();
  const { ready } = useAuth();
  const [isLoaded, setIsLoaded] = useState(false);
  const [name, setName] = useState("");
  const [study, setStudy] = useState("");
  const [faculty, setFaculty] = useState("");
  const [nim, setNim] = useState("");
  const [semester, setSemester] = useState("5");
  const [bio, setBio] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [originalRoleTitle, setOriginalRoleTitle] = useState("");
  const [selectedRole, setSelectedRole] = useState("");
  const [skills, setSkills] = useState([]);
  const [newSkill, setNewSkill] = useState("");
  const [githubUrl, setGithubUrl] = useState("");
  const [behanceUrl, setBehanceUrl] = useState("");
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [reputationScore, setReputationScore] = useState(0);
  const [reviewsCount, setReviewsCount] = useState(0);
  const [completedCount, setCompletedCount] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    if (!ready) return;
    profilApi
      .getMyProfile()
      .then((data) => {
        if (!data) return;
        setName(data.name || "");
        setStudy(data.major || "");
        setFaculty(data.faculty || "");
        setNim(data.nim || "");
        setBio(data.bio || "");
        setAvatarUrl(data.avatarUrl || "");
        setOriginalRoleTitle(data.roleTitle || "");
        const matchedRole = roles.find(
          ([, rName]) => roleGroup(rName) === roleGroup(data.roleTitle)
        );
        setSelectedRole(matchedRole ? matchedRole[1] : "");
        setSkills(Array.isArray(data.skills) ? data.skills : []);
        const links = data.portfolioLinks || {};
        setGithubUrl(links.github || "");
        setBehanceUrl(links.behance || "");
        setLinkedinUrl(links.linkedin || "");
        setWebsiteUrl(links.website || "");
        setReputationScore(Number(data.reputationScore || 0));
        setReviewsCount(data.reviewsCount ?? 0);
        setCompletedCount(data.completedCompetitionsCount ?? 0);
        setIsLoaded(true);
      })
      .catch((err) => setStatusMessage(err?.message || "Gagal memuat profil."));
  }, [ready]);

  const handleAddSkill = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      const clean = newSkill.trim();
      if (clean && !skills.includes(clean)) {
        if (skills.length >= 20) {
          setStatusMessage("Maksimal 20 skill.");
          return;
        }
        setSkills([...skills, clean]);
        setNewSkill("");
      }
    }
  };

  const handleRemoveSkill = (skillToRemove) => {
    setSkills(skills.filter((s) => s !== skillToRemove));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setStatusMessage("");
    setFieldErrors({});

    if (skills.length === 0) {
      setStatusMessage("Minimal 1 skill wajib diisi.");
      return;
    }

    // NFR Visual Validation: cek domain portofolio sebelum menyimpan apa pun,
    // supaya profil tidak tersimpan sebagian bila tautan ditolak server.
    const domainErrors = {};
    [
      ["github", githubUrl, "github.com"],
      ["behance", behanceUrl, "behance.net"],
      ["linkedin", linkedinUrl, "linkedin.com"],
      ["website", websiteUrl, null],
    ].forEach(([key, url, domain]) => {
      if (!url.trim()) return;
      try {
        const host = new URL(url.trim()).hostname.replace(/^www\./, "");
        if (domain && host !== domain) {
          domainErrors[`portfolioLinks.${key}`] = `URL harus berasal dari ${domain}`;
        }
      } catch {
        domainErrors[`portfolioLinks.${key}`] = "Format URL tidak valid (awali dengan https://)";
      }
    });
    if (Object.keys(domainErrors).length > 0) {
      setFieldErrors(domainErrors);
      setStatusMessage("Periksa kembali tautan portofolio yang ditandai merah.");
      return;
    }

    // Pertahankan roleTitle detail dari BE bila kelompok peran tidak diganti
    const roleTitle =
      selectedRole && roleGroup(selectedRole) !== roleGroup(originalRoleTitle)
        ? selectedRole
        : originalRoleTitle || selectedRole;

    const profilePayload = {
      name: name.trim(),
      major: study.trim(),
      faculty: faculty.trim(),
      bio: bio.trim(),
    };
    if (nim.trim()) profilePayload.nim = nim.trim();
    if (roleTitle) profilePayload.roleTitle = roleTitle;
    if (avatarUrl.trim()) profilePayload.avatarUrl = avatarUrl.trim();

    const portfolioLinks = {};
    if (githubUrl.trim()) portfolioLinks.github = githubUrl.trim();
    if (behanceUrl.trim()) portfolioLinks.behance = behanceUrl.trim();
    if (linkedinUrl.trim()) portfolioLinks.linkedin = linkedinUrl.trim();
    if (websiteUrl.trim()) portfolioLinks.website = websiteUrl.trim();

    setIsSaving(true);
    try {
      await profilApi.updateProfile(profilePayload);
      await profilApi.updateSkills(skills);
      await profilApi.updatePortfolio(portfolioLinks);
      setStatusMessage("✓ Perubahan profil berhasil disimpan ke server!");
      setTimeout(() => {
        router.push("/profil");
      }, 600);
    } catch (err) {
      setFieldErrors(getFieldErrors(err));
      setStatusMessage(err?.message || "Gagal menyimpan profil.");
    } finally {
      setIsSaving(false);
    }
  };

  const completenessChecks = [
    name,
    faculty,
    study,
    selectedRole || originalRoleTitle,
    bio,
    avatarUrl,
    skills.length > 0,
    githubUrl || behanceUrl || linkedinUrl || websiteUrl,
  ];
  const completeness = Math.round(
    (completenessChecks.filter(Boolean).length / completenessChecks.length) * 100
  );

  const statistics = [
    [`${completeness}%`, "Kelengkapan Profil"],
    [`${skills.length}`, "Skill Terdaftar"],
    [`${reputationScore.toFixed(1)} ★`, "Skor Rapor Kolaborasi"],
    [`${completedCount} / ${reviewsCount}`, "Lomba Selesai / Ulasan"],
  ];

  return (
    <div className="flex min-h-screen flex-col bg-[#F8F9FA] text-[#0C0C20]">
      <Navbar active="profil" />

      <main className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <nav
          aria-label="Breadcrumb"
          className="mb-8 flex flex-wrap gap-3 text-sm font-semibold"
        >
          <Link href="/profil" className="text-gray-500 hover:text-[#D89201]">
            PROFIL KAMU ›
          </Link>

          <span className="text-[#D89201]">KUSTOMISASI PROFIL</span>
        </nav>

        <form onSubmit={handleSave}>
          <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h1 className="text-3xl font-bold">Kustomisasi Profil</h1>

              <p className="mt-2 text-sm text-gray-500">
                Lengkapi identitas dan keahlian untuk mendukung kolaborasi tim.
              </p>
            </div>

            <button
              type="submit"
              disabled={isSaving || !isLoaded}
              className="cursor-pointer rounded-full bg-[#D89201] hover:bg-[#FEC008] disabled:opacity-60 px-6 py-3 text-sm font-semibold text-[#0C0C20] transition"
            >
              {isSaving ? "Menyimpan..." : "Simpan Perubahan"}
            </button>
          </div>

          {statusMessage && (
            <div className="mb-5 rounded-2xl border border-[#D89201]/40 bg-[#FFFBEB] px-4 py-3 text-xs font-semibold text-[#0C0C20]">
              {statusMessage}
            </div>
          )}

          {/* Identitas */}
          <section className="rounded-3xl bg-[#0C0C20] p-6 text-white shadow-md">
            <div className="flex flex-col gap-6 sm:flex-row">
              <div className="flex shrink-0 flex-col items-center gap-3">
                <img
                  src={avatarUrl || "/assets/sobatpodium/profile-3.png"}
                  alt={name}
                  className="h-24 w-24 rounded-full border-4 border-[#D89201]/50 object-cover bg-white/10"
                />

                <button
                  type="button"
                  onClick={() => {
                    const nextUrl = prompt(
                      "Masukkan URL Foto Profil:",
                      avatarUrl
                    );
                    if (nextUrl && nextUrl.trim()) {
                      setAvatarUrl(nextUrl.trim());
                    }
                  }}
                  className="cursor-pointer rounded-full bg-white/10 hover:bg-white/20 px-4 py-2 text-xs transition"
                >
                  Ubah Foto
                </button>
              </div>

              <div className="min-w-0 flex-1 space-y-4">
                <label className="block">
                  <span className="text-xs text-[#FEDC8A]">
                    NAMA LENGKAP &amp; GELAR MAHASISWA
                  </span>

                  <input
                    type="text"
                    name="name"
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className={inputClass}
                  />
                  <FieldError message={fieldErrors.name} />
                </label>
                <FieldError message={fieldErrors.avatarUrl} />

                <div className="grid gap-4 md:grid-cols-2">
                  <label className="block">
                    <span className="text-xs text-gray-400">
                      Program Studi &amp; Fakultas
                    </span>

                    <input
                      type="text"
                      name="study"
                      value={study}
                      onChange={(e) => setStudy(e.target.value)}
                      className={inputClass}
                    />
                    <FieldError message={fieldErrors.major || fieldErrors.faculty} />
                  </label>

                  <div className="grid grid-cols-2 gap-3">
                    <label className="block">
                      <span className="text-xs text-gray-400">NIM</span>

                      <input
                        type="text"
                        name="nim"
                        value={nim}
                        onChange={(e) => setNim(e.target.value)}
                        className={inputClass}
                      />
                    </label>

                    <label className="block">
                      <span className="text-xs text-gray-400">
                        Semester Aktif
                      </span>

                      <select
                        name="semester"
                        value={semester}
                        onChange={(e) => setSemester(e.target.value)}
                        className={inputClass}
                      >
                        {Array.from({ length: 14 }, (_, index) => (
                          <option key={index + 1} value={String(index + 1)}>
                            Semester {index + 1}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                </div>
              </div>
            </div>

            <label className="mt-6 block border-t border-white/10 pt-5">
              <span className="text-xs text-[#FEDC8A]">
                BIO &amp; PERSONA KOMPETISI (ELEVATOR PITCH)
              </span>

              <textarea
                name="bio"
                rows={4}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className={`${inputClass} resize-y leading-6`}
              />
              <span className="mt-1 block text-[10px] text-gray-400">{bio.length}/500</span>
              <FieldError message={fieldErrors.bio} />
            </label>
          </section>

          <div className="my-5 grid items-start gap-5 lg:grid-cols-3">
            {/* Peran */}
            <Card title="Peran Utama Tim">
              <p className="mb-4 text-sm leading-5 text-gray-500">
                Pilih peran yang sesuai dengan keahlianmu.
              </p>

              <fieldset className="space-y-3">
                <legend className="sr-only">Pilihan peran utama</legend>

                {roles.map(([emoji, roleName, description]) => (
                  <label
                    key={roleName}
                    className="flex cursor-pointer items-center gap-3 rounded-xl border border-gray-200 p-3 has-[:checked]:border-[#D89201] has-[:checked]:bg-[#FFFBF1]"
                  >
                    <span className="text-xl">{emoji}</span>

                    <span className="flex-1">
                      <span className="block text-xs font-semibold">
                        {roleName}
                      </span>
                      <span className="mt-1 block text-[10px] text-gray-500">
                        {description}
                      </span>
                    </span>

                    <input
                      type="radio"
                      name="role"
                      value={roleName}
                      checked={selectedRole === roleName}
                      onChange={() => setSelectedRole(roleName)}
                      className="accent-[#D89201]"
                    />
                  </label>
                ))}
              </fieldset>
            </Card>

            {/* Keahlian */}
            <Card title="Kelola Skill Tags">
              <p className="mb-4 text-sm leading-5 text-gray-500">
                Keahlian teknis dan alat yang dikuasai (tekan Enter untuk menambah).
              </p>

              <input
                type="text"
                aria-label="Tambah keahlian"
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                onKeyDown={handleAddSkill}
                placeholder="Ketik keahlian lalu tekan Enter..."
                className="mb-4 w-full rounded-xl border border-gray-200 bg-white px-3 py-3 text-xs outline-none focus:border-[#D89201]"
              />

              <div className="flex flex-wrap gap-2">
                {skills.map((skill) => (
                  <button
                    key={skill}
                    type="button"
                    onClick={() => handleRemoveSkill(skill)}
                    title="Klik untuk menghapus skill"
                    className="rounded-full bg-[#FEDC8A] hover:bg-[#FEC008] px-3 py-2 text-xs font-medium cursor-pointer flex items-center gap-1.5 transition"
                  >
                    <span>{skill}</span>
                    <span className="text-[10px] text-gray-700">✕</span>
                  </button>
                ))}
              </div>

              <p className="mt-4 text-xs text-gray-500">
                {skills.length} keahlian terpilih
              </p>
            </Card>

            {/* Portofolio */}
            <Card title="Tautan Portofolio Validasi">
              <p className="mb-4 text-sm leading-5 text-gray-500">
                Tautan repositori dan portofolio karya mahasiswa.
              </p>

              <div className="space-y-3">
                <label className="block rounded-xl border border-gray-200 bg-gray-50 p-3">
                  <span className="text-[10px] font-semibold uppercase text-gray-500">
                    GitHub Repository
                  </span>
                  <input
                    type="url"
                    value={githubUrl}
                    onChange={(e) => setGithubUrl(e.target.value)}
                    placeholder="https://github.com/username"
                    className="mt-2 w-full rounded border border-gray-200 bg-white px-2 py-2 text-xs outline-none focus:border-[#D89201]"
                  />
                  <span className="mt-1 block text-[11px] text-red-500">{fieldErrors["portfolioLinks.github"]}</span>
                </label>

                <label className="block rounded-xl border border-gray-200 bg-gray-50 p-3">
                  <span className="text-[10px] font-semibold uppercase text-gray-500">
                    Behance Portfolio
                  </span>
                  <input
                    type="url"
                    value={behanceUrl}
                    onChange={(e) => setBehanceUrl(e.target.value)}
                    placeholder="https://behance.net/username"
                    className="mt-2 w-full rounded border border-gray-200 bg-white px-2 py-2 text-xs outline-none focus:border-[#D89201]"
                  />
                  <span className="mt-1 block text-[11px] text-red-500">{fieldErrors["portfolioLinks.behance"]}</span>
                </label>

                <label className="block rounded-xl border border-gray-200 bg-gray-50 p-3">
                  <span className="text-[10px] font-semibold uppercase text-gray-500">
                    LinkedIn Profile
                  </span>
                  <input
                    type="url"
                    value={linkedinUrl}
                    onChange={(e) => setLinkedinUrl(e.target.value)}
                    placeholder="https://linkedin.com/in/username"
                    className="mt-2 w-full rounded border border-gray-200 bg-white px-2 py-2 text-xs outline-none focus:border-[#D89201]"
                  />
                  <span className="mt-1 block text-[11px] text-red-500">{fieldErrors["portfolioLinks.linkedin"]}</span>
                </label>

                <label className="block rounded-xl border border-gray-200 bg-gray-50 p-3">
                  <span className="text-[10px] font-semibold uppercase text-gray-500">
                    Website / Dribbble
                  </span>
                  <input
                    type="url"
                    value={websiteUrl}
                    onChange={(e) => setWebsiteUrl(e.target.value)}
                    placeholder="https://..."
                    className="mt-2 w-full rounded border border-gray-200 bg-white px-2 py-2 text-xs outline-none focus:border-[#D89201]"
                  />
                  <span className="mt-1 block text-[11px] text-red-500">{fieldErrors["portfolioLinks.website"]}</span>
                </label>
              </div>
            </Card>
          </div>

          {/* Statistik */}
          <Card title="Statistik & Bobot Profil">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {statistics.map(([value, label]) => (
                <div
                  key={label}
                  className="rounded-2xl border border-gray-200 bg-gray-50 p-4"
                >
                  <p className="text-2xl font-bold">{value}</p>
                  <p className="mt-1 text-xs text-gray-500">{label}</p>
                </div>
              ))}
            </div>

            <div className="mt-6">
              <div className="mb-2 flex justify-between text-xs">
                <span className="text-gray-500">
                  Status Matchmaking Readiness
                </span>
                <span className="font-semibold text-[#8B5B00]">
                  {completeness >= 85 ? "Sangat Siap" : completeness >= 60 ? "Cukup Siap" : "Perlu Dilengkapi"}
                </span>
              </div>

              <div
                role="progressbar"
                aria-label="Kesiapan matchmaking"
                aria-valuenow={completeness}
                aria-valuemin={0}
                aria-valuemax={100}
                className="h-2 rounded-full bg-gray-100"
              >
                <div
                  className="h-full rounded-full bg-[#D89201]"
                  style={{ width: `${completeness}%` }}
                />
              </div>
            </div>
          </Card>
        </form>

        <Link
          href="/profil"
          className="mt-6 inline-block text-sm font-semibold text-[#8B5B00] hover:underline"
        >
          ← Kembali ke Profil
        </Link>
      </main>

      <footer className="mt-auto border-t border-gray-200 bg-white px-6 py-6 text-center text-xs text-gray-500">
        © 2026 SobatPodium. Platform Agregator Kompetisi Mahasiswa Indonesia.
      </footer>
    </div>
  );
}
