"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "@/components/layout/Navbar";
import { getCurrentUserId, profilApi } from "@/lib/api";

const defaultSkills = [
  "UI/UX Design",
  "React.js",
  "Figma Layout",
  "Design System",
  "User Research",
  "User Persona",
  "Wireframing",
  "Usability Testing",
];

const roles = [
  ["🎨", "Hipster (Lead UI/UX)", "Desain, Interaksi, User Research"],
  ["💻", "Hacker (Teknis)", "Frontend, Backend, AI / Data Science"],
  ["📊", "Hustler (Bisnis & Pitch)", "Pitching, Business Model, Finance"],
];

const statistics = [
  ["95%", "Kelengkapan Profil"],
  ["24x", "Profil Dilihat Pekan Ini"],
  ["4.9 ★", "Skor Rapor Kolaborasi"],
  ["120", "Poin TAK / Portofolio"],
];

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

export default function EditProfilePage() {
  const router = useRouter();
  const [userId, setUserId] = useState(1);
  const [name, setName] = useState("Daniartha Wiku");
  const [study, setStudy] = useState("Desain Komunikasi Visual (DKV)");
  const [faculty, setFaculty] = useState("Fakultas Industri Kreatif (FIK)");
  const [nim, setNim] = useState("103022400119");
  const [semester, setSemester] = useState("5");
  const [bio, setBio] = useState(
    "Fokus pada Product Interface, Design System skalabel, dan riset pengguna berbasis empati. Berpengalaman 3x hackathon nasional tanpa pernah mangkir saat deadline sprint."
  );
  const [avatarUrl, setAvatarUrl] = useState(
    "/assets/sobatpodium/profile-3.png"
  );
  const [selectedRole, setSelectedRole] = useState("Hipster (Lead UI/UX)");
  const [skills, setSkills] = useState(defaultSkills);
  const [newSkill, setNewSkill] = useState("");
  const [githubUrl, setGithubUrl] = useState("https://github.com/daniartha");
  const [behanceUrl, setBehanceUrl] = useState("https://behance.net/daniartha");
  const [linkedinUrl, setLinkedinUrl] = useState(
    "https://linkedin.com/in/daniartha"
  );
  const [isSaving, setIsSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");

  useEffect(() => {
    const activeId = getCurrentUserId();

    profilApi
      .getProfile(activeId)
      .then((data) => {
        setUserId(activeId);
        if (!data) return;
        if (data.name) setName(data.name);
        if (data.major) setStudy(data.major);
        if (data.faculty) setFaculty(data.faculty);
        if (data.nim) setNim(data.nim);
        if (data.bio) setBio(data.bio);
        if (data.avatarUrl) setAvatarUrl(data.avatarUrl);
        if (data.roleTitle) {
          const matchedRole = roles.find(([, rName]) =>
            data.roleTitle
              .toLowerCase()
              .includes(rName.split(" ")[0].toLowerCase())
          );
          setSelectedRole(matchedRole ? matchedRole[1] : data.roleTitle);
        }
        if (Array.isArray(data.skills) && data.skills.length > 0) {
          setSkills(data.skills);
        }
        if (data.portfolioLinks) {
          if (data.portfolioLinks.github)
            setGithubUrl(data.portfolioLinks.github);
          if (data.portfolioLinks.behance)
            setBehanceUrl(data.portfolioLinks.behance);
          if (data.portfolioLinks.linkedin)
            setLinkedinUrl(data.portfolioLinks.linkedin);
        }
      })
      .catch(() => {});
  }, []);

  const handleAddSkill = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      const clean = newSkill.trim();
      if (clean && !skills.includes(clean)) {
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
    setIsSaving(true);
    setStatusMessage("");

    try {
      await Promise.all([
        profilApi.updateProfile(userId, {
          name: name.trim(),
          major: study.trim(),
          faculty: faculty.trim(),
          nim: nim.trim(),
          roleTitle: selectedRole,
          bio: bio.trim(),
        }),
        profilApi.updateSkills(userId, skills),
        profilApi.updatePortfolio(userId, {
          ...(githubUrl.trim() ? { github: githubUrl.trim() } : {}),
          ...(behanceUrl.trim() ? { behance: behanceUrl.trim() } : {}),
          ...(linkedinUrl.trim() ? { linkedin: linkedinUrl.trim() } : {}),
        }),
      ]);
      setStatusMessage("✓ Perubahan profil berhasil disimpan ke server!");
      setTimeout(() => {
        router.push("/profil");
      }, 600);
    } catch (err) {
      setStatusMessage(
        err?.message || "Gagal menyimpan profil. Pastikan server API berjalan."
      );
    } finally {
      setIsSaving(false);
    }
  };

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
              disabled={isSaving}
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
                  src={avatarUrl}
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
                </label>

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
                    className="mt-2 w-full rounded border border-gray-200 bg-white px-2 py-2 text-xs outline-none focus:border-[#D89201]"
                  />
                </label>

                <label className="block rounded-xl border border-gray-200 bg-gray-50 p-3">
                  <span className="text-[10px] font-semibold uppercase text-gray-500">
                    Behance Portfolio
                  </span>
                  <input
                    type="url"
                    value={behanceUrl}
                    onChange={(e) => setBehanceUrl(e.target.value)}
                    className="mt-2 w-full rounded border border-gray-200 bg-white px-2 py-2 text-xs outline-none focus:border-[#D89201]"
                  />
                </label>

                <label className="block rounded-xl border border-gray-200 bg-gray-50 p-3">
                  <span className="text-[10px] font-semibold uppercase text-gray-500">
                    LinkedIn Profile
                  </span>
                  <input
                    type="url"
                    value={linkedinUrl}
                    onChange={(e) => setLinkedinUrl(e.target.value)}
                    className="mt-2 w-full rounded border border-gray-200 bg-white px-2 py-2 text-xs outline-none focus:border-[#D89201]"
                  />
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
                  Sangat Siap
                </span>
              </div>

              <div
                role="progressbar"
                aria-label="Kesiapan matchmaking"
                aria-valuenow={95}
                aria-valuemin={0}
                aria-valuemax={100}
                className="h-2 rounded-full bg-gray-100"
              >
                <div className="h-full w-[95%] rounded-full bg-[#D89201]" />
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
