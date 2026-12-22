"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  Plus,
  RefreshCw,
  X,
} from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import ProfileCard, {
  FACULTY_OPTIONS,
  FALLBACK_AVATAR,
  computeCompleteness,
  isValidHttpUrl,
} from "@/components/profile/ProfileCard";
import { getFieldErrors, profilApi } from "@/lib/api";
import { useAuth } from "@/lib/useAuth";

const ROLES = [
  ["🎨", "Hipster (Lead UI/UX)", "Desain, Interaksi, User Research"],
  ["💻", "Hacker (Teknis)", "Frontend, Backend, AI / Data Science"],
  ["📊", "Hustler (Bisnis & Pitch)", "Pitching, Business Model, Finance"],
];

const roleGroup = (title = "") => title.split(/[\s/(]/)[0].toLowerCase();

function darkInputClass(hasError) {
  return `mt-1 w-full rounded-xl border bg-[#16152F] px-3 py-2 text-sm text-white outline-none transition ${
    hasError
      ? "border-red-500 focus:border-red-400"
      : "border-white/10 focus:border-[#D89201]"
  }`;
}

function lightInputClass(hasError) {
  return `mt-2 w-full rounded-lg border bg-white px-2.5 py-2 text-xs text-[#0C0C20] outline-none transition ${
    hasError
      ? "border-red-500 focus:border-red-500"
      : "border-gray-200 focus:border-[#D89201]"
  }`;
}

function FieldError({ message, dark = false }) {
  if (!message) return null;
  return (
    <span
      role="alert"
      className={`mt-1 block text-[11px] font-medium ${
        dark ? "text-red-400" : "text-[#DC2626]"
      }`}
    >
      {message}
    </span>
  );
}

export default function EditProfilePage() {
  const router = useRouter();
  const { ready } = useAuth();
  const requestIdRef = useRef(0);
  const redirectTimerRef = useRef(null);

  const [loadStatus, setLoadStatus] = useState("loading");
  const [loadError, setLoadError] = useState("");
  const [name, setName] = useState("");
  const [study, setStudy] = useState("");
  const [faculty, setFaculty] = useState("");
  const [nim, setNim] = useState("");
  const [bio, setBio] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [avatarDraft, setAvatarDraft] = useState("");
  const [isEditingAvatar, setIsEditingAvatar] = useState(false);
  const [failedAvatarUrl, setFailedAvatarUrl] = useState(null);
  const [originalRoleTitle, setOriginalRoleTitle] = useState("");
  const [selectedRole, setSelectedRole] = useState("");
  const [skills, setSkills] = useState([]);
  const [newSkill, setNewSkill] = useState("");
  const [skillHint, setSkillHint] = useState("");
  const [githubUrl, setGithubUrl] = useState("");
  const [behanceUrl, setBehanceUrl] = useState("");
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [reputationScore, setReputationScore] = useState(0);
  const [reviewsCount, setReviewsCount] = useState(0);
  const [completedCount, setCompletedCount] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  const [statusBanner, setStatusBanner] = useState({ type: "", message: "" });
  const [fieldErrors, setFieldErrors] = useState({});

  const loadProfile = useCallback(() => {
    const currentId = ++requestIdRef.current;
    return profilApi
      .getMyProfile()
      .then((data) => {
        if (currentId !== requestIdRef.current || !data) return;
        setName(data.name || "");
        setStudy(data.major || "");
        setFaculty(data.faculty || "");
        setNim(data.nim || "");
        setBio(data.bio || "");
        setAvatarUrl(data.avatarUrl || "");
        setAvatarDraft(data.avatarUrl || "");
        setOriginalRoleTitle(data.roleTitle || "");
        const matchedRole = ROLES.find(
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
        setLoadError("");
        setLoadStatus("loaded");
      })
      .catch((err) => {
        if (currentId !== requestIdRef.current) return;
        setLoadError(err?.message || "Gagal memuat data profil.");
        setLoadStatus("error");
      });
  }, []);

  useEffect(() => {
    if (ready) loadProfile();
  }, [ready, loadProfile]);

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) clearTimeout(redirectTimerRef.current);
    };
  }, []);

  const handleRetryLoad = () => {
    setLoadStatus("loading");
    setLoadError("");
    loadProfile();
  };

  const clearFieldError = (key) => {
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const addSkill = () => {
    const clean = newSkill.trim();
    if (!clean) return;
    if (skills.some((s) => s.toLowerCase() === clean.toLowerCase())) {
      setSkillHint(`Skill "${clean}" sudah ada di daftar.`);
      return;
    }
    if (skills.length >= 20) {
      setSkillHint("Maksimal 20 skill yang dapat ditambahkan.");
      return;
    }
    setSkills((prev) => [...prev, clean]);
    setNewSkill("");
    setSkillHint("");
    clearFieldError("skills");
  };

  const handleSkillKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addSkill();
    }
  };

  const handleRemoveSkill = (skillToRemove) => {
    setSkills((prev) => prev.filter((s) => s !== skillToRemove));
    setSkillHint("");
  };

  const handleApplyAvatar = () => {
    const clean = avatarDraft.trim();
    if (clean && !isValidHttpUrl(clean)) {
      setFieldErrors((prev) => ({
        ...prev,
        avatarUrl: "URL foto harus diawali http:// atau https://",
      }));
      return;
    }
    clearFieldError("avatarUrl");
    setFailedAvatarUrl(null);
    setAvatarUrl(clean);
    setIsEditingAvatar(false);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setStatusBanner({ type: "", message: "" });
    setFieldErrors({});

    const nextErrors = {};

    if (name.trim().length < 2) {
      nextErrors.name = "Nama lengkap minimal 2 karakter.";
    }
    if (!faculty.trim()) {
      nextErrors.faculty = "Fakultas wajib diisi.";
    }
    if (!study.trim()) {
      nextErrors.major = "Program studi wajib diisi.";
    }
    if (bio.trim().length > 500) {
      nextErrors.bio = "Bio maksimal 500 karakter.";
    }
    if (avatarUrl.trim() && !isValidHttpUrl(avatarUrl)) {
      nextErrors.avatarUrl = "URL foto harus diawali http:// atau https://";
    }
    if (skills.length === 0) {
      nextErrors.skills = "Minimal 1 skill wajib diisi.";
    }

    [
      ["github", githubUrl, "github.com"],
      ["behance", behanceUrl, "behance.net"],
      ["linkedin", linkedinUrl, "linkedin.com"],
      ["website", websiteUrl, null],
    ].forEach(([key, url, domain]) => {
      if (!url.trim()) return;
      if (!isValidHttpUrl(url)) {
        nextErrors[`portfolioLinks.${key}`] =
          "Format URL tidak valid (awali dengan https://)";
        return;
      }
      const host = new URL(url.trim()).hostname.replace(/^www\./, "");
      if (domain && host !== domain) {
        nextErrors[`portfolioLinks.${key}`] = `URL harus berasal dari ${domain}`;
      }
    });

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      setStatusBanner({
        type: "error",
        message: "Periksa kembali kolom yang ditandai merah.",
      });
      return;
    }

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
      setStatusBanner({
        type: "success",
        message: "Perubahan profil berhasil disimpan ke server.",
      });
      redirectTimerRef.current = setTimeout(() => {
        router.push("/profil");
      }, 600);
    } catch (err) {
      setFieldErrors(getFieldErrors(err));
      setStatusBanner({
        type: "error",
        message: err?.message || "Gagal menyimpan perubahan profil.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const completeness = computeCompleteness({
    name,
    faculty,
    major: study,
    roleTitle: selectedRole || originalRoleTitle,
    bio,
    avatarUrl,
    skills,
    portfolioLinks: {
      github: githubUrl,
      behance: behanceUrl,
      linkedin: linkedinUrl,
      website: websiteUrl,
    },
  });

  const statistics = [
    [`${completeness}%`, "Kelengkapan Profil"],
    [`${skills.length}`, "Skill Terdaftar"],
    [`${reputationScore.toFixed(1)} ★`, "Skor Rapor Kolaborasi"],
    [`${completedCount} / ${reviewsCount}`, "Lomba Selesai / Ulasan"],
  ];

  const previewAvatar =
    avatarUrl && failedAvatarUrl !== avatarUrl ? avatarUrl : FALLBACK_AVATAR;

  return (
    <div className="flex min-h-screen flex-col bg-[#F8F9FA] text-[#0C0C20]">
      <Navbar active="profil" />

      <main className="mx-auto w-full max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
        <nav
          aria-label="Breadcrumb"
          className="mb-8 flex flex-wrap gap-3 text-sm font-semibold"
        >
          <Link
            href="/profil"
            className="text-gray-500 transition hover:text-[#D89201] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D89201]"
          >
            PROFIL KAMU ›
          </Link>
          <span className="text-[#D89201]">KUSTOMISASI PROFIL</span>
        </nav>

        {loadStatus === "loading" ? (
          <div
            className="animate-pulse space-y-5"
            aria-busy="true"
            aria-label="Memuat form edit profil"
          >
            <div className="h-12 w-72 rounded-2xl bg-gray-200" />
            <div className="h-64 rounded-3xl bg-gray-200" />
            <div className="grid gap-5 lg:grid-cols-3">
              <div className="h-64 rounded-3xl bg-gray-200" />
              <div className="h-64 rounded-3xl bg-gray-200" />
              <div className="h-64 rounded-3xl bg-gray-200" />
            </div>
          </div>
        ) : loadStatus === "error" ? (
          <div className="rounded-3xl border border-[#DC2626]/30 bg-white px-6 py-16 text-center shadow-sm">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#FEE2E2] text-[#DC2626]">
              <AlertCircle className="h-7 w-7" aria-hidden="true" />
            </div>
            <h1 className="mb-2 text-lg font-bold">Gagal Memuat Profil</h1>
            <p className="mb-6 text-sm text-gray-500">{loadError}</p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleRetryLoad}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#D89201] px-6 py-3 text-sm font-semibold text-[#0C0C20] transition hover:bg-[#FEC008]"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                Coba Lagi
              </button>
              <Link
                href="/profil"
                className="rounded-full border border-gray-200 bg-white px-6 py-3 text-sm font-semibold text-[#0C0C20] transition hover:bg-gray-50"
              >
                Kembali ke Profil
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSave} noValidate>
            <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h1 className="text-3xl font-bold">Kustomisasi Profil</h1>
                <p className="mt-2 text-sm text-gray-500">
                  Lengkapi identitas dan keahlian untuk mendukung kolaborasi
                  tim.
                </p>
              </div>

              <button
                type="submit"
                disabled={isSaving}
                className="cursor-pointer rounded-full bg-[#D89201] px-6 py-3 text-sm font-semibold text-[#0C0C20] transition hover:bg-[#FEC008] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D89201] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSaving ? "Menyimpan..." : "Simpan Perubahan"}
              </button>
            </div>

            {statusBanner.message && (
              <div
                role="status"
                className={`mb-5 flex items-center gap-2.5 rounded-2xl border px-4 py-3 text-xs font-semibold ${
                  statusBanner.type === "error"
                    ? "border-[#DC2626]/30 bg-[#FEE2E2] text-[#DC2626]"
                    : "border-emerald-200 bg-emerald-50 text-emerald-700"
                }`}
              >
                {statusBanner.type === "error" ? (
                  <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                ) : (
                  <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                )}
                <span>{statusBanner.message}</span>
              </div>
            )}

            <section className="rounded-3xl bg-[#0C0C20] p-6 text-white shadow-md">
              <div className="flex flex-col gap-6 sm:flex-row">
                <div className="flex shrink-0 flex-col items-center gap-3">
                  <img
                    src={previewAvatar}
                    alt={name || "Foto Profil"}
                    onError={() => setFailedAvatarUrl(avatarUrl || null)}
                    className="h-24 w-24 rounded-full border-4 border-[#D89201]/50 bg-white/10 object-cover"
                  />

                  <button
                    type="button"
                    onClick={() => {
                      setAvatarDraft(avatarUrl);
                      setIsEditingAvatar((prev) => !prev);
                    }}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-white/10 px-4 py-2 text-xs transition hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D89201]"
                  >
                    <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                    {isEditingAvatar ? "Tutup" : "Ubah Foto"}
                  </button>
                </div>

                <div className="min-w-0 flex-1 space-y-4">
                  {isEditingAvatar && (
                    <div className="rounded-2xl border border-white/10 bg-[#16152F] p-4">
                      <label className="block">
                        <span className="text-xs text-[#FEDC8A]">
                          URL FOTO PROFIL (HTTPS)
                        </span>
                        <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                          <input
                            type="url"
                            name="avatarUrl"
                            value={avatarDraft}
                            onChange={(e) => {
                              setAvatarDraft(e.target.value);
                              clearFieldError("avatarUrl");
                            }}
                            aria-invalid={Boolean(fieldErrors.avatarUrl)}
                            placeholder="https://images.unsplash.com/..."
                            className="min-w-0 flex-1 rounded-xl border border-white/10 bg-[#0C0C20] px-3 py-2 text-xs text-white outline-none focus:border-[#D89201]"
                          />
                          <button
                            type="button"
                            onClick={handleApplyAvatar}
                            className="cursor-pointer rounded-xl bg-[#D89201] px-4 py-2 text-xs font-semibold text-[#0C0C20] transition hover:bg-[#FEC008]"
                          >
                            Terapkan
                          </button>
                        </div>
                      </label>
                      <FieldError message={fieldErrors.avatarUrl} dark />
                    </div>
                  )}

                  <label className="block">
                    <span className="text-xs text-[#FEDC8A]">
                      NAMA LENGKAP &amp; GELAR MAHASISWA
                    </span>
                    <input
                      type="text"
                      name="name"
                      autoComplete="name"
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        clearFieldError("name");
                      }}
                      aria-invalid={Boolean(fieldErrors.name)}
                      className={darkInputClass(Boolean(fieldErrors.name))}
                    />
                    <FieldError message={fieldErrors.name} dark />
                  </label>

                  <div className="grid gap-4 md:grid-cols-3">
                    <label className="block">
                      <span className="text-xs text-gray-400">Fakultas</span>
                      <input
                        type="text"
                        name="faculty"
                        list="faculty-options"
                        value={faculty}
                        onChange={(e) => {
                          setFaculty(e.target.value);
                          clearFieldError("faculty");
                        }}
                        aria-invalid={Boolean(fieldErrors.faculty)}
                        placeholder="Contoh: Fakultas Informatika"
                        className={darkInputClass(Boolean(fieldErrors.faculty))}
                      />
                      <datalist id="faculty-options">
                        {FACULTY_OPTIONS.map((item) => (
                          <option key={item} value={item} />
                        ))}
                      </datalist>
                      <FieldError message={fieldErrors.faculty} dark />
                    </label>

                    <label className="block">
                      <span className="text-xs text-gray-400">
                        Program Studi
                      </span>
                      <input
                        type="text"
                        name="study"
                        value={study}
                        onChange={(e) => {
                          setStudy(e.target.value);
                          clearFieldError("major");
                        }}
                        aria-invalid={Boolean(fieldErrors.major)}
                        placeholder="Contoh: S1 Rekayasa Perangkat Lunak"
                        className={darkInputClass(Boolean(fieldErrors.major))}
                      />
                      <FieldError message={fieldErrors.major} dark />
                    </label>

                    <label className="block">
                      <span className="text-xs text-gray-400">NIM</span>
                      <input
                        type="text"
                        name="nim"
                        value={nim}
                        onChange={(e) => {
                          setNim(e.target.value);
                          clearFieldError("nim");
                        }}
                        aria-invalid={Boolean(fieldErrors.nim)}
                        placeholder="Contoh: 103022400119"
                        className={darkInputClass(Boolean(fieldErrors.nim))}
                      />
                      <FieldError message={fieldErrors.nim} dark />
                    </label>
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
                  onChange={(e) => {
                    setBio(e.target.value);
                    clearFieldError("bio");
                  }}
                  aria-invalid={Boolean(fieldErrors.bio) || bio.length > 500}
                  className={`${darkInputClass(
                    Boolean(fieldErrors.bio) || bio.length > 500
                  )} resize-y leading-6`}
                />
                <span
                  className={`mt-1 block text-[10px] ${
                    bio.length > 500 ? "font-semibold text-red-400" : "text-gray-400"
                  }`}
                >
                  {bio.length}/500
                </span>
                <FieldError message={fieldErrors.bio} dark />
              </label>
            </section>

            <div className="my-5 grid items-start gap-5 lg:grid-cols-3">
              <ProfileCard title="Peran Utama Tim">
                <p className="mb-4 text-sm leading-5 text-gray-500">
                  Pilih peran yang sesuai dengan keahlianmu.
                </p>

                <fieldset className="space-y-3">
                  <legend className="sr-only">Pilihan peran utama</legend>

                  {ROLES.map(([emoji, roleName, description]) => (
                    <label
                      key={roleName}
                      className="flex cursor-pointer items-center gap-3 rounded-xl border border-gray-200 p-3 has-[:checked]:border-[#D89201] has-[:checked]:bg-[#FFFBF1]"
                    >
                      <span className="text-xl" aria-hidden="true">
                        {emoji}
                      </span>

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
              </ProfileCard>

              <ProfileCard title="Kelola Skill Tags">
                <p className="mb-4 text-sm leading-5 text-gray-500">
                  Keahlian teknis dan alat yang dikuasai (ketik lalu tekan Enter
                  atau klik Tambah).
                </p>

                <div className="mb-2 flex gap-2">
                  <input
                    type="text"
                    aria-label="Tambah keahlian"
                    value={newSkill}
                    onChange={(e) => {
                      setNewSkill(e.target.value);
                      if (skillHint) setSkillHint("");
                    }}
                    onKeyDown={handleSkillKeyDown}
                    aria-invalid={Boolean(fieldErrors.skills)}
                    placeholder="Contoh: Figma, Next.js..."
                    className={`min-w-0 flex-1 rounded-xl border bg-white px-3 py-2.5 text-xs outline-none transition ${
                      fieldErrors.skills
                        ? "border-red-500 focus:border-red-500"
                        : "border-gray-200 focus:border-[#D89201]"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={addSkill}
                    className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-xl bg-[#0C0C20] px-3.5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#D89201] hover:text-[#0C0C20] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D89201]"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    Tambah
                  </button>
                </div>

                {skillHint && (
                  <p className="mb-3 text-[11px] font-medium text-[#8B5B00]">
                    {skillHint}
                  </p>
                )}
                <FieldError message={fieldErrors.skills} />

                <div className="mt-4 flex flex-wrap gap-2">
                  {skills.map((skill) => (
                    <button
                      key={skill}
                      type="button"
                      onClick={() => handleRemoveSkill(skill)}
                      aria-label={`Hapus skill ${skill}`}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#FEDC8A] px-3 py-2 text-xs font-semibold text-[#0C0C20] transition hover:bg-[#FEC008] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D89201]"
                    >
                      <span>{skill}</span>
                      <X className="h-3 w-3 text-[#0C0C20]/70" aria-hidden="true" />
                    </button>
                  ))}
                </div>

                <p className="mt-4 text-xs text-gray-500">
                  {skills.length} dari maksimal 20 keahlian terpilih
                </p>
              </ProfileCard>

              <ProfileCard title="Tautan Portofolio Validasi">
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
                      name="githubUrl"
                      value={githubUrl}
                      onChange={(e) => {
                        setGithubUrl(e.target.value);
                        clearFieldError("portfolioLinks.github");
                      }}
                      aria-invalid={Boolean(fieldErrors["portfolioLinks.github"])}
                      placeholder="https://github.com/username"
                      className={lightInputClass(
                        Boolean(fieldErrors["portfolioLinks.github"])
                      )}
                    />
                    <FieldError message={fieldErrors["portfolioLinks.github"]} />
                  </label>

                  <label className="block rounded-xl border border-gray-200 bg-gray-50 p-3">
                    <span className="text-[10px] font-semibold uppercase text-gray-500">
                      Behance Portfolio
                    </span>
                    <input
                      type="url"
                      name="behanceUrl"
                      value={behanceUrl}
                      onChange={(e) => {
                        setBehanceUrl(e.target.value);
                        clearFieldError("portfolioLinks.behance");
                      }}
                      aria-invalid={Boolean(
                        fieldErrors["portfolioLinks.behance"]
                      )}
                      placeholder="https://behance.net/username"
                      className={lightInputClass(
                        Boolean(fieldErrors["portfolioLinks.behance"])
                      )}
                    />
                    <FieldError message={fieldErrors["portfolioLinks.behance"]} />
                  </label>

                  <label className="block rounded-xl border border-gray-200 bg-gray-50 p-3">
                    <span className="text-[10px] font-semibold uppercase text-gray-500">
                      LinkedIn Profile
                    </span>
                    <input
                      type="url"
                      name="linkedinUrl"
                      value={linkedinUrl}
                      onChange={(e) => {
                        setLinkedinUrl(e.target.value);
                        clearFieldError("portfolioLinks.linkedin");
                      }}
                      aria-invalid={Boolean(
                        fieldErrors["portfolioLinks.linkedin"]
                      )}
                      placeholder="https://linkedin.com/in/username"
                      className={lightInputClass(
                        Boolean(fieldErrors["portfolioLinks.linkedin"])
                      )}
                    />
                    <FieldError
                      message={fieldErrors["portfolioLinks.linkedin"]}
                    />
                  </label>

                  <label className="block rounded-xl border border-gray-200 bg-gray-50 p-3">
                    <span className="text-[10px] font-semibold uppercase text-gray-500">
                      Website / Dribbble
                    </span>
                    <input
                      type="url"
                      name="websiteUrl"
                      value={websiteUrl}
                      onChange={(e) => {
                        setWebsiteUrl(e.target.value);
                        clearFieldError("portfolioLinks.website");
                      }}
                      aria-invalid={Boolean(
                        fieldErrors["portfolioLinks.website"]
                      )}
                      placeholder="https://..."
                      className={lightInputClass(
                        Boolean(fieldErrors["portfolioLinks.website"])
                      )}
                    />
                    <FieldError message={fieldErrors["portfolioLinks.website"]} />
                  </label>
                </div>
              </ProfileCard>
            </div>

            <ProfileCard title="Statistik & Bobot Profil">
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
                    {completeness >= 85
                      ? "Sangat Siap"
                      : completeness >= 60
                      ? "Cukup Siap"
                      : "Perlu Dilengkapi"}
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
            </ProfileCard>
          </form>
        )}

        <Link
          href="/profil"
          className="mt-6 inline-block text-sm font-semibold text-[#8B5B00] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D89201]"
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