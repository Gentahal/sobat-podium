"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  SobatPodiumLogo,
  GoogleIcon,
  GitHubIcon,
  BehanceIcon,
  LinkedInIcon,
} from "@/components/icons/AuthIcons";
import { authApi, profilApi } from "@/lib/api";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function FieldError({ message }) {
  if (!message) return null;
  return (
    <p role="alert" className="mt-1 text-[11px] font-medium text-red-500">
      {message}
    </p>
  );
}

export default function RegisterPage() {
  const router = useRouter();
  // Form State
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [faculty, setFaculty] = useState("Fakultas Informatika");
  const [major, setMajor] = useState("");
  const [role, setRole] = useState("hipster"); // hipster | hacker | hustler
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [openToCollab, setOpenToCollab] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  // Selected Skills State (Max 5)
  const [selectedSkills, setSelectedSkills] = useState([]);

  const availableSkills = [
    "UI/UX Design",
    "Figma",
    "Illustrator",
    "React.js",
    "Business Plan",
    "Wireframing",
    "User Research",
    "Python AI",
    "Flutter",
    "Pitch Deck",
  ];

  // Portfolio Links State
  const [githubUrl, setGithubUrl] = useState("");
  const [behanceUrl, setBehanceUrl] = useState("");
  const [linkedinUrl, setLinkedinUrl] = useState("");

  const toggleSkill = (skill) => {
    if (selectedSkills.includes(skill)) {
      setSelectedSkills(selectedSkills.filter((s) => s !== skill));
    } else {
      if (selectedSkills.length >= 5) {
        alert("Maksimal 5 keahlian utama.");
        return;
      }
      setSelectedSkills([...selectedSkills, skill]);
    }
  };

  // FR-1: validasi sisi klien → Inline Error Message per field
  const validate = () => {
    const errs = {};
    if (fullName.trim().length < 2) errs.name = "Nama lengkap minimal 2 karakter.";
    if (!email.trim()) errs.email = "Email wajib diisi.";
    else if (!EMAIL_PATTERN.test(email.trim()))
      errs.email = "Format email tidak valid, contoh: nama@student.ac.id";
    if (!major.trim()) errs.major = "Program studi wajib diisi.";
    if (password.length < 8) errs.password = "Kata sandi minimal 8 karakter.";
    else if (!/[A-Za-z]/.test(password) || !/\d/.test(password))
      errs.password = "Kata sandi harus kombinasi huruf dan angka.";
    const domainRules = [
      ["github", githubUrl, "github.com"],
      ["behance", behanceUrl, "behance.net"],
      ["linkedin", linkedinUrl, "linkedin.com"],
    ];
    domainRules.forEach(([key, url, domain]) => {
      if (!url.trim()) return;
      try {
        const host = new URL(url.trim()).hostname.replace(/^www\./, "");
        if (host !== domain) errs[key] = `Tautan harus dari domain ${domain}`;
      } catch {
        errs[key] = "Format URL tidak valid (awali dengan https://)";
      }
    });
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) {
      setErrorMessage("Periksa kembali kolom yang ditandai merah.");
      return;
    }

    const roleMap = {
      hipster: "Hipster / UI/UX Designer",
      hacker: "Hacker / Fullstack Engineer",
      hustler: "Hustler / Business & Pitch Strategist",
    };

    setErrorMessage("");
    setIsSubmitting(true);

    try {
      const res = await authApi.signup({
        name: fullName.trim(),
        email: email.trim(),
        password,
        faculty,
        major: major.trim(),
        roleTitle: roleMap[role] || "Hipster / UI/UX Designer",
        skills: selectedSkills,
      });

      if (res?.user?.id) {
        const portfolioLinks = {};
        if (githubUrl.trim()) portfolioLinks.github = githubUrl.trim();
        if (behanceUrl.trim()) portfolioLinks.behance = behanceUrl.trim();
        if (linkedinUrl.trim()) portfolioLinks.linkedin = linkedinUrl.trim();

        // Token sudah tersimpan dari signup → endpoint /profil/me bisa langsung dipakai
        if (Object.keys(portfolioLinks).length > 0) {
          await profilApi.updatePortfolio(portfolioLinks).catch(() => {});
        }
        if (!openToCollab) {
          await profilApi.toggleAvailability(false).catch(() => {});
        }
      }

      router.push("/dashboard");
    } catch (err) {
      setFieldErrors(err?.fieldErrors || {});
      setErrorMessage(err?.message || "Gagal mendaftarkan akun baru.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F5F8] text-[#0C0C20] flex flex-col justify-between py-5 px-4 sm:px-6 lg:px-8">
      {/* Floating Pill Navbar */}
      <header className="max-w-6xl w-full mx-auto">
        <nav className="bg-white rounded-full px-6 py-3.5 shadow-sm border border-gray-100 flex items-center justify-between">
          <Link href="/login" className="flex items-center">
            <SobatPodiumLogo />
          </Link>
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gray-100 hover:bg-gray-200 text-[#0C0C20] text-xs font-semibold transition-colors"
          >
            Masuk ke Akun ↗
          </Link>
        </nav>
      </header>

      {/* Main 2-Column Bento Grid */}
      <main className="max-w-6xl w-full mx-auto my-auto py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column (5 Cols): Bento Cards Stack */}
          <div className="lg:col-span-5 space-y-5">
            {/* Bento Card 1: Dark Anti-Free Rider Card */}
            <section className="bg-[#0C0C20] rounded-[24px] p-6 text-white shadow-sm relative overflow-clip">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1A1A32] border border-[#2D2D4D] text-[#FEDC8A] text-[11px] font-semibold tracking-wide mb-3">
                <span>🛡️</span> EKOSISTEM ANTI-FREE RIDER
              </div>

              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white mb-2 leading-snug">
                Bangun Portofolio Juara Tanpa Drama.
              </h2>

              <p className="text-gray-300 text-xs leading-relaxed">
                Kolaborasi lintas fakultas tanpa rasa cemas. Tak ada lagi numpang nama berkat sistem
                transparansi <span className="font-semibold text-white">Rapor Kolaborasi</span>{" "}
                berbasis peer-review terverifikasi.
              </p>

              {/* Status Box */}
              <div className="bg-white/5 border border-white/10 rounded-xl p-3.5 mt-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-white">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      openToCollab ? "bg-[#10B981] animate-pulse" : "bg-gray-400"
                    }`}
                  />
                  <span>
                    Status: {openToCollab ? "Open to Collaborate" : "Not Available"}
                  </span>
                </div>
                <div className="text-[11px] text-[#10B981] mt-0.5">
                  {openToCollab
                    ? "Lampu Hijau Aktif — Siap di-scout tim potensial"
                    : "Status Non-aktif — Anda tidak muncul di matchmaking"}
                </div>
              </div>

              {/* Star Rating Footer */}
              <div className="text-[#FEC008] text-xs font-medium mt-3.5 flex items-center gap-1.5">
                <span>★ 4.9/5.0</span>
                <span className="text-gray-400 font-normal">
                  Rata-rata Kepuasan Tim di 120+ Kampus Seluruh Indonesia
                </span>
              </div>
            </section>

            {/* Bento Card 2: Pratinjau Langsung Kartu Profil */}
            <section className="bg-white rounded-[24px] p-5 border border-gray-200 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#0C0C20] text-white text-[10px] font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]"></span>
                  Pratinjau Langsung
                </span>
                <span className="text-[11px] text-gray-400 font-medium flex items-center gap-1">
                  <span>🪪</span> Kartu Profil Kamu
                </span>
              </div>

              <h3 className="text-sm font-bold text-[#0C0C20]">
                Tampilan Profil Kolaboratormu
              </h3>
              <p className="text-[11px] text-gray-500 mb-3.5">
                Begini tampilan profilmu bagi rekan tim yang mencari kolaborator di SobatPodium.
              </p>

              {/* Inner Profile Card Preview */}
              <div className="border border-gray-200 rounded-xl p-4 bg-white shadow-2xs">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    {/* Dynamic Avatar with Initial */}
                    <div className="w-10 h-10 rounded-full bg-[#FEC008] text-[#0C0C20] font-bold text-xs flex items-center justify-center shrink-0 border border-amber-300">
                      {fullName
                        .split(" ")
                        .map((n) => n[0])
                        .slice(0, 2)
                        .join("") || "SP"}
                    </div>
                    <div>
                      <div className="font-bold text-xs text-[#0C0C20] flex items-center gap-1">
                        <span>{fullName || "Nama Mahasiswa"}</span>
                        <span className="text-blue-500 text-xs" title="Terverifikasi">
                          ✓
                        </span>
                      </div>
                      <div className="text-[10px] text-gray-500 capitalize">
                        {role === "hipster"
                          ? "Hipster (UI/UX)"
                          : role === "hacker"
                          ? "Hacker (Dev & Data)"
                          : "Hustler (Bisnis & Pitch)"}{" "}
                        • {major || "Program Studi"}
                      </div>
                    </div>
                  </div>

                  {openToCollab && (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#ECFDF5] text-[#10B981] border border-[#A7F3D0] text-[10px] font-semibold">
                      Open to Collab
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-gray-100">
                  <span className="text-[11px] font-medium text-gray-600 flex items-center gap-1">
                    <span>⭐ 4.9</span>{" "}
                    <span className="text-gray-400 text-[10px]">(Siap Terverifikasi)</span>
                  </span>
                  <span className="text-[10px] font-extrabold tracking-wider text-[#D89201] uppercase">
                    RAPOR AKTIF
                  </span>
                </div>

                {/* Selected Skills Preview */}
                <div className="mt-3">
                  <div className="text-[10px] text-gray-400 font-bold uppercase mb-1.5">
                    KEAHLIAN TERPILIH:
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedSkills.length > 0 ? (
                      selectedSkills.map((skill) => (
                        <span
                          key={skill}
                          className="px-2.5 py-0.5 rounded-full bg-[#FEDC8A] border border-[#D89201]/30 text-[#0C0C20] text-[10px] font-semibold flex items-center gap-1"
                        >
                          <span>✓</span> {skill}
                        </span>
                      ))
                    ) : (
                      <span className="text-[10px] text-gray-400 italic">
                        Belum ada skill yang dipilih
                      </span>
                    )}
                  </div>
                </div>

                {/* Portfolio Badges */}
                <div className="flex items-center gap-2 mt-3 pt-2.5 border-t border-gray-100 text-[10px] text-gray-500">
                  <span className="font-medium text-gray-400">Portofolio:</span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-gray-50 border border-gray-200 text-[#0C0C20]">
                    &lt;&gt; GitHub
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-gray-50 border border-gray-200 text-[#0C0C20]">
                    🖋 Behance
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-gray-50 border border-gray-200 text-[#0C0C20]">
                    💼 LinkedIn
                  </span>
                </div>
              </div>

              {/* Bottom Tip */}
              <div className="bg-[#FFF9EC] border border-[#FEDC8A] rounded-xl p-3 mt-3.5 flex items-start gap-2.5">
                <span className="text-sm">💡</span>
                <p className="text-[11px] text-amber-950 leading-snug">
                  Profil dengan skill &amp; tautan portofolio terverifikasi berpeluang{" "}
                  <span className="font-bold text-[#0C0C20]">4x lebih cepat</span> dipilih
                  menjadi ketua/anggota tim inti.
                </p>
              </div>
            </section>

            {/* Bento Card 3: Keahlian Populer Mahasiswa */}
            <section className="bg-white rounded-[24px] p-5 border border-gray-200 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#0C0C20] text-white text-[10px] font-semibold">
                  <span>⚡</span> Keahlian Populer Mahasiswa
                </span>
                <span className="text-[10px] text-gray-400 font-medium">Updated real-time</span>
              </div>

              <h3 className="text-sm font-bold text-[#0C0C20] mt-2">
                Skill yang Paling Dicari Tim
              </h3>
              <p className="text-[11px] text-gray-500 mb-3.5">
                Pilih keahlianmu agar mudah ditemukan rekan tim ideal dalam &lt; 3 menit.
              </p>

              {/* Tag Cloud */}
              <div className="flex flex-wrap gap-2">
                <span className="px-3 py-1 rounded-full bg-[#FEDC8A] border border-[#D89201]/30 text-[#0C0C20] text-xs font-semibold">
                  UI/UX Design
                </span>
                <span className="px-3 py-1 rounded-full bg-white border border-gray-200 text-[#0C0C20] text-xs font-medium">
                  React.js
                </span>
                <span className="px-3 py-1 rounded-full bg-[#FEDC8A] border border-[#D89201]/30 text-[#0C0C20] text-xs font-semibold">
                  Pitch Deck
                </span>
                <span className="px-3 py-1 rounded-full bg-white border border-gray-200 text-[#0C0C20] text-xs font-medium">
                  Financial Model
                </span>
                <span className="px-3 py-1 rounded-full bg-[#0C0C20] text-white text-xs font-semibold">
                  Python AI
                </span>
                <span className="px-3 py-1 rounded-full bg-[#FEDC8A] border border-[#D89201]/30 text-[#0C0C20] text-xs font-semibold">
                  Figma
                </span>
                <span className="px-3 py-1 rounded-full bg-white border border-gray-200 text-[#0C0C20] text-xs font-medium">
                  Copywriting
                </span>
                <span className="px-3 py-1 rounded-full bg-white border border-gray-200 text-[#0C0C20] text-xs font-medium">
                  Flutter
                </span>
                <span className="px-3 py-1 rounded-full bg-[#FEDC8A] border border-[#D89201]/30 text-[#0C0C20] text-xs font-semibold">
                  Design Sprint
                </span>
                <span className="px-3 py-1 rounded-full bg-white border border-gray-200 text-[#0C0C20] text-xs font-medium">
                  Public Speaking
                </span>
              </div>

              {/* Tip Box */}
              <div className="bg-gray-50 border border-gray-100 rounded-xl p-2.5 mt-3.5 flex items-center gap-2">
                <span className="text-xs">💡</span>
                <p className="text-[11px] text-gray-600">
                  Profil dengan minimal 3 skill memiliki peluang 4x lebih tinggi diajak membentuk tim.
                </p>
              </div>
            </section>
          </div>

          {/* Right Column (7 Cols): Registration Form Card */}
          <section className="lg:col-span-7 bg-white rounded-[28px] p-6 sm:p-8 md:p-9 shadow-sm border border-gray-100">
            {/* Header */}
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-[#D89201] uppercase mb-1">
              <span className="w-2 h-2 rounded-full bg-[#D89201]"></span>
              REGISTRASI AKUN BARU
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0C0C20] tracking-tight">
              Mulai Perjalanan Podium-mu
            </h1>
            <p className="text-xs sm:text-sm text-gray-500 mt-1 mb-6">
              Daftarkan diri, tunjukkan keahlian, dan temukan tim lintas fakultas untuk kompetisi mendatang.
            </p>

            {errorMessage && (
              <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-xs flex items-center gap-2">
                <span>⚠️</span>
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              {/* Row 1: Nama Lengkap & Email Kampus */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#0C0C20] mb-1.5">
                    Nama Lengkap <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-xs">
                      👤
                    </span>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Nama Lengkap Anda"
                      required
                      aria-invalid={Boolean(fieldErrors.name)}
                      className={`w-full pl-9 pr-4 py-2.5 rounded-xl border ${fieldErrors.name ? "border-red-400" : "border-gray-200"} text-xs sm:text-sm text-[#0C0C20] focus:outline-none focus:border-[#D89201] focus:ring-2 focus:ring-[#D89201]/20 transition-all`}
                    />
                  </div>
                  <FieldError message={fieldErrors.name} />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#0C0C20] mb-1.5">
                    Email Kampus / Mahasiswa <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-xs">
                      🎓
                    </span>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="nama@student.kampus.ac.id"
                      required
                      aria-invalid={Boolean(fieldErrors.email)}
                      className={`w-full pl-9 pr-4 py-2.5 rounded-xl border ${fieldErrors.email ? "border-red-400" : "border-gray-200"} text-xs sm:text-sm text-[#0C0C20] focus:outline-none focus:border-[#D89201] focus:ring-2 focus:ring-[#D89201]/20 transition-all`}
                    />
                  </div>
                  <FieldError message={fieldErrors.email} />
                  <p className="text-[10px] text-gray-400 mt-1 flex items-center gap-1">
                    <span>ℹ</span> Gunakan domain .ac.id atau email resmi
                  </p>
                </div>
              </div>

              {/* Row 2: Fakultas, Prodi & Peran Utama */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Left: Fakultas & Program Studi */}
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-[#0C0C20] mb-1.5">
                      Fakultas <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-xs">
                        🏛️
                      </span>
                      <select
                        value={faculty}
                        onChange={(e) => setFaculty(e.target.value)}
                        className="w-full pl-9 pr-8 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm text-[#0C0C20] bg-white focus:outline-none focus:border-[#D89201] focus:ring-2 focus:ring-[#D89201]/20 appearance-none cursor-pointer"
                      >
                        <option value="Fakultas Informatika">Fakultas Informatika</option>
                        <option value="Fakultas Industri Kreatif">Fakultas Industri Kreatif</option>
                        <option value="Fakultas Ekonomi & Bisnis">Fakultas Ekonomi &amp; Bisnis</option>
                        <option value="Fakultas Teknik Elektro">Fakultas Teknik Elektro</option>
                        <option value="Fakultas Komunikasi & Ilmu Sosial">
                          Fakultas Komunikasi &amp; Ilmu Sosial
                        </option>
                      </select>
                      <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none text-xs">
                        ▼
                      </span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#0C0C20] mb-1.5">
                      Program Studi <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-xs">
                        📖
                      </span>
                      <input
                        type="text"
                        value={major}
                        onChange={(e) => setMajor(e.target.value)}
                        placeholder="Contoh: S1 Informatika"
                        required
                        aria-invalid={Boolean(fieldErrors.major)}
                        className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm text-[#0C0C20] focus:outline-none focus:border-[#D89201] focus:ring-2 focus:ring-[#D89201]/20 transition-all"
                      />
                    </div>
                    <FieldError message={fieldErrors.major} />
                  </div>
                </div>

                {/* Right: Peran Utama */}
                <div>
                  <label className="block text-xs font-bold text-[#0C0C20] mb-1.5">
                    Peran Utama <span className="text-red-500">*</span>
                  </label>
                  <div className="space-y-2">
                    {/* Hipster */}
                    <div
                      onClick={() => setRole("hipster")}
                      className={`p-2.5 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                        role === "hipster"
                          ? "border-[#D89201] bg-[#FFFBEB] text-[#0C0C20] shadow-2xs"
                          : "border-gray-200 hover:border-gray-300 text-gray-700 bg-white"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-sm">🎨</span>
                        <span className="text-xs font-bold">Hipster (UI/UX &amp; Desain)</span>
                      </div>
                      <div
                        className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                          role === "hipster"
                            ? "border-[#D89201] bg-[#D89201]"
                            : "border-gray-300"
                        }`}
                      >
                        {role === "hipster" && (
                          <div className="w-1.5 h-1.5 rounded-full bg-white" />
                        )}
                      </div>
                    </div>

                    {/* Hacker */}
                    <div
                      onClick={() => setRole("hacker")}
                      className={`p-2.5 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                        role === "hacker"
                          ? "border-[#D89201] bg-[#FFFBEB] text-[#0C0C20] shadow-2xs"
                          : "border-gray-200 hover:border-gray-300 text-gray-700 bg-white"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-sm">💻</span>
                        <span className="text-xs font-semibold">Hacker (Dev &amp; Data)</span>
                      </div>
                      <div
                        className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                          role === "hacker"
                            ? "border-[#D89201] bg-[#D89201]"
                            : "border-gray-300"
                        }`}
                      >
                        {role === "hacker" && (
                          <div className="w-1.5 h-1.5 rounded-full bg-white" />
                        )}
                      </div>
                    </div>

                    {/* Hustler */}
                    <div
                      onClick={() => setRole("hustler")}
                      className={`p-2.5 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                        role === "hustler"
                          ? "border-[#D89201] bg-[#FFFBEB] text-[#0C0C20] shadow-2xs"
                          : "border-gray-200 hover:border-gray-300 text-gray-700 bg-white"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-sm">💼</span>
                        <span className="text-xs font-semibold">Hustler (Bisnis &amp; Pitch)</span>
                      </div>
                      <div
                        className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                          role === "hustler"
                            ? "border-[#D89201] bg-[#D89201]"
                            : "border-gray-300"
                        }`}
                      >
                        {role === "hustler" && (
                          <div className="w-1.5 h-1.5 rounded-full bg-white" />
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Row 3: Pilih Keahlian Utama (Maksimal 5) */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-bold text-[#0C0C20]">
                    Pilih Keahlian Utama (Maksimal 5) <span className="text-red-500">*</span>
                  </label>
                  <span className="text-[11px] text-gray-400 font-medium">
                    {selectedSkills.length} dari 5 terpilih
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {availableSkills.map((skill) => {
                    const isSelected = selectedSkills.includes(skill);
                    return (
                      <button
                        key={skill}
                        type="button"
                        onClick={() => toggleSkill(skill)}
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                          isSelected
                            ? "bg-[#FEDC8A] border border-[#D89201] text-[#0C0C20] shadow-2xs"
                            : "bg-white border border-gray-200 hover:border-gray-300 text-gray-600"
                        }`}
                      >
                        <span>{isSelected ? "✓" : "+"}</span>
                        <span>{skill}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Row 4: Tautkan Portofolio (Untuk Validasi Rekan Tim) */}
              <div>
                <label className="block text-xs font-bold text-[#0C0C20] mb-2">
                  Tautkan Portofolio (Untuk Validasi Rekan Tim)
                </label>
                <div className="space-y-2.5">
                  {/* GitHub */}
                  <div className="flex items-center rounded-xl border border-gray-200 bg-white overflow-hidden focus-within:border-[#D89201] focus-within:ring-2 focus-within:ring-[#D89201]/20">
                    <span className="pl-3.5 pr-2 text-gray-500 text-xs font-mono">&lt;&gt;</span>
                    <input
                      type="url"
                      value={githubUrl}
                      onChange={(e) => setGithubUrl(e.target.value)}
                      placeholder="Koneksikan GitHub"
                      className="w-full py-2.5 text-xs text-[#0C0C20] placeholder-gray-500 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setGithubUrl(githubUrl ? "" : "https://github.com/")
                      }
                      className="px-3.5 py-1.5 my-1 mr-1 text-[11px] font-bold rounded-lg bg-gray-100 hover:bg-gray-200 text-[#0C0C20] transition-colors cursor-pointer"
                    >
                      GitHub
                    </button>
                  </div>

                  {/* Behance */}
                  <div className="flex items-center rounded-xl border border-gray-200 bg-white overflow-hidden focus-within:border-[#D89201] focus-within:ring-2 focus-within:ring-[#D89201]/20">
                    <span className="pl-3.5 pr-2 text-gray-500 text-xs">🖋</span>
                    <input
                      type="url"
                      value={behanceUrl}
                      onChange={(e) => setBehanceUrl(e.target.value)}
                      placeholder="Koneksikan Behance"
                      className="w-full py-2.5 text-xs text-[#0C0C20] placeholder-gray-500 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setBehanceUrl(behanceUrl ? "" : "https://behance.net/")
                      }
                      className="px-3.5 py-1.5 my-1 mr-1 text-[11px] font-bold rounded-lg bg-gray-100 hover:bg-gray-200 text-[#0C0C20] transition-colors cursor-pointer"
                    >
                      Behance
                    </button>
                  </div>

                  {/* LinkedIn */}
                  <div className="flex items-center rounded-xl border border-gray-200 bg-white overflow-hidden focus-within:border-[#D89201] focus-within:ring-2 focus-within:ring-[#D89201]/20">
                    <span className="pl-3.5 pr-2 text-gray-500 text-xs">💼</span>
                    <input
                      type="url"
                      value={linkedinUrl}
                      onChange={(e) => setLinkedinUrl(e.target.value)}
                      placeholder="Koneksikan LinkedIn"
                      className="w-full py-2.5 text-xs text-[#0C0C20] placeholder-gray-500 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setLinkedinUrl(linkedinUrl ? "" : "https://linkedin.com/in/")
                      }
                      className="px-3.5 py-1.5 my-1 mr-1 text-[11px] font-bold rounded-lg bg-gray-100 hover:bg-gray-200 text-[#0C0C20] transition-colors cursor-pointer"
                    >
                      LinkedIn
                    </button>
                  </div>
                  <FieldError
                    message={
                      fieldErrors.github ||
                      fieldErrors.behance ||
                      fieldErrors.linkedin
                    }
                  />
                </div>
              </div>

              {/* Row 5: Kata Sandi */}
              <div>
                <label className="block text-xs font-bold text-[#0C0C20] mb-1.5">
                  Kata Sandi (Password) <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-xs">
                    🔒
                  </span>
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimal 8 karakter"
                    required
                    className="w-full pl-9 pr-12 py-2.5 rounded-xl border border-red-300 text-xs sm:text-sm text-[#0C0C20] focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-500/20 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 text-xs cursor-pointer"
                  >
                    {showPassword ? "🙈" : "👁"}
                  </button>
                </div>
                <FieldError message={fieldErrors.password} />
                <p className="text-[11px] text-red-500 font-medium mt-1.5 flex items-center gap-1">
                  <span>⚠️</span>
                  <span>Kata sandi minimal 8 karakter dan kombinasi huruf serta angka.</span>
                </p>
              </div>

              {/* Row 6: Toggle Open to Collaborate */}
              <div className="bg-[#ECFDF5] border border-[#A7F3D0] rounded-xl p-3.5 flex items-start gap-3 mt-4">
                <button
                  type="button"
                  onClick={() => setOpenToCollab(!openToCollab)}
                  className={`w-11 h-6 rounded-full transition-colors relative shrink-0 mt-0.5 cursor-pointer ${
                    openToCollab ? "bg-[#10B981]" : "bg-gray-300"
                  }`}
                >
                  <span
                    className={`block w-5 h-5 rounded-full bg-white shadow-md transform transition-transform ${
                      openToCollab ? "translate-x-5" : "translate-x-0.5"
                    }`}
                  />
                </button>
                <div>
                  <div className="text-xs font-bold text-[#0C0C20]">
                    Aktifkan status &lsquo;Open to Collaborate&rsquo; (lampu hijau) sekarang agar dapat
                    menerima undangan tim.
                  </div>
                  <div className="text-[11px] text-gray-600 mt-0.5">
                    Rekan satu universitas dapat langsung mengirim undangan matchmaking ke profilmu.
                  </div>
                </div>
              </div>

              {/* Submit CTA */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-[#D89201] hover:bg-[#FEC008] disabled:opacity-60 text-[#0C0C20] font-bold py-3.5 px-4 rounded-xl text-sm transition-all shadow-sm hover:shadow flex items-center justify-center gap-2 mt-4 cursor-pointer"
              >
                <span>
                  {isSubmitting
                    ? "Mendaftarkan Akun..."
                    : "Buat Akun & Mulai Kolaborasi"}
                </span>
                <span>🚀</span>
              </button>

              {/* Terms Footer */}
              <p className="text-center text-[10px] text-gray-400 mt-3">
                Dengan mendaftar, kamu menyetujui{" "}
                <a href="#" className="font-semibold text-gray-600 hover:underline">
                  Kode Etik Kolaborasi
                </a>{" "}
                &amp;{" "}
                <a href="#" className="font-semibold text-gray-600 hover:underline">
                  Kebijakan Privasi
                </a>{" "}
                SobatPodium.
              </p>
            </form>
          </section>
        </div>
      </main>

      {/* Footer */}
      <footer className="max-w-6xl w-full mx-auto py-4 flex flex-col sm:flex-row items-center justify-between text-xs text-gray-400 gap-2 border-t border-gray-200/60 mt-4">
        <div>© 2026 SobatPodium. Platform Agregator Kompetisi Mahasiswa Indonesia</div>
        <div className="flex items-center gap-4 text-[11px]">
          <a href="#" className="hover:text-gray-600 transition-colors">
            Kebijakan Privasi
          </a>
          <span>•</span>
          <a href="#" className="hover:text-gray-600 transition-colors">
            Syarat &amp; Ketentuan
          </a>
          <span>•</span>
          <a href="#" className="hover:text-gray-600 transition-colors">
            Panduan Keamanan
          </a>
        </div>
      </footer>
    </div>
  );
}
