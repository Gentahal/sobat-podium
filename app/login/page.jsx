"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { SobatPodiumLogo, GoogleIcon, GitHubIcon } from "@/components/icons/AuthIcons";
import { authApi } from "@/lib/api";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("dimas@student.ac.id");
  const [password, setPassword] = useState("password123");
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  // FR-1: validasi sisi klien dengan Inline Error Message per field
  const validate = () => {
    const errs = {};
    if (!email.trim()) errs.email = "Email wajib diisi.";
    else if (!EMAIL_PATTERN.test(email.trim()))
      errs.email = "Format email tidak valid, gunakan email aktif Anda.";
    if (!password) errs.password = "Kata sandi wajib diisi.";
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) {
      setError("");
      return;
    }
    setError("");
    setIsLoading(true);
    try {
      await authApi.login({ email: email.trim(), password });
      const next = new URLSearchParams(window.location.search).get("next");
      router.push(next && next.startsWith("/") ? next : "/dashboard");
    } catch (err) {
      setFieldErrors(err?.fieldErrors || {});
      setError(err?.message || "Email atau password salah.");
    } finally {
      setIsLoading(false);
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
          <div className="text-xs text-gray-400 hidden sm:block">
            Platform Agregator Kompetisi &amp; Matchmaking Mahasiswa
          </div>
        </nav>
      </header>

      {/* Main 2-Column Bento Grid */}
      <main className="max-w-6xl w-full mx-auto my-auto py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left Column: Dark Bento Card (Showcase & Social Proof) */}
          <section className="lg:col-span-7 bg-[#0C0C20] rounded-[28px] p-7 sm:p-9 md:p-10 text-white flex flex-col justify-between shadow-lg relative overflow-clip">
            {/* Subtle radial ambient glow */}
            <div className="absolute -top-24 -right-24 w-80 h-80 bg-[#D89201]/10 rounded-full blur-3xl pointer-events-none" />

            <div>
              {/* Top Category Badge */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#1A1A32] border border-[#2D2D4D] text-[#FEDC8A] text-xs font-semibold tracking-wide mb-6">
                <span>🚀</span> PLATFORM MAHASISWA AMBIS
              </div>

              {/* Main Headline */}
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-white leading-[1.25] mb-4">
                TEMUKAN TIM IMPIAN &amp;{" "}
                <span className="text-[#FEC008] underline decoration-[#FEC008] decoration-2 underline-offset-4">
                  NAIK PODIUM
                </span>{" "}
                BERSAMA →
              </h1>

              {/* Subtitle Paragraph */}
              <p className="text-gray-300 text-xs sm:text-sm md:text-[14px] leading-relaxed mb-7 max-w-xl">
                Kolaborasi lintas fakultas tanpa drama canggung via DM atau cemas dapat rekan{" "}
                <span className="italic text-gray-200">free-rider</span>. Terhubung dengan 2.400+
                mahasiswa terkurasi siap bertanding di Gemastik, PKM, Hackathon, hingga Business Plan.
              </p>

              {/* Avatar Stack + Active Indicator */}
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex -space-x-2.5 overflow-hidden">
                  <div className="inline-block h-9 w-9 rounded-full ring-2 ring-[#0C0C20] overflow-hidden bg-amber-200">
                    <img
                      src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80"
                      alt="Mahasiswi"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="inline-block h-9 w-9 rounded-full ring-2 ring-[#0C0C20] overflow-hidden bg-blue-200">
                    <img
                      src="https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=100&auto=format&fit=crop&q=80"
                      alt="Mahasiswa"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="inline-block h-9 w-9 rounded-full ring-2 ring-[#0C0C20] overflow-hidden bg-rose-200">
                    <img
                      src="https://images.unsplash.com/photo-1517841905240-472988babdf9?w=100&auto=format&fit=crop&q=80"
                      alt="Mahasiswi"
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>

                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#181830] border border-[#2A2A48] text-xs text-gray-200">
                  <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse"></span>
                  <span>2k+ Mahasiswa Aktif Siap Kolaborasi</span>
                </div>
              </div>
            </div>

            {/* Bottom Highlight Testimonial Card */}
            <article className="bg-[#FEDC8A] rounded-2xl p-5 md:p-6 text-[#0C0C20] mt-8 shadow-sm">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-[11px] font-extrabold tracking-wider uppercase flex items-center gap-1.5 text-[#0C0C20]">
                  <span>★</span> RAPOR KOLABORASI TERVERIFIKASI
                </span>
                <div className="flex items-center text-[#D89201] text-xs">
                  <span>★</span>
                  <span>★</span>
                  <span>★</span>
                  <span>★</span>
                  <span>★</span>
                </div>
              </div>

              <p className="text-xs sm:text-sm font-medium italic text-[#0C0C20] leading-snug">
                &ldquo;Berkat SobatPodium, saya dapat tim lintas jurusan (FIF x FIK) dan juara 1 UX Gemastik tanpa drama free-rider!&rdquo;
              </p>

              <div className="text-right font-bold text-xs text-[#0C0C20] mt-2">
                — Dimas Pratama (DKV)
              </div>
            </article>
          </section>

          {/* Right Column: White Bento Card (Login Form) */}
          <section className="lg:col-span-5 bg-white rounded-[28px] p-7 sm:p-9 md:p-10 shadow-sm border border-gray-100 flex flex-col justify-between">
            <div>
              {/* Form Title & Subtitle */}
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0C0C20] tracking-tight">
                Selamat Datang Kembali
              </h2>
              <p className="text-gray-500 text-xs sm:text-sm mt-1.5 mb-6">
                Masuk untuk melihat update kompetisi &amp; undangan tim Anda.
              </p>

              {/* Inline Error Message (if any) */}
              {error && (
                <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-xs flex items-center gap-2">
                  <span>⚠️</span>
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                {/* Field: Email */}
                <div>
                  <label
                    htmlFor="email"
                    className="block text-xs font-bold text-[#0C0C20] mb-1.5"
                  >
                    Email Kampus / Pribadi <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setFieldErrors((prev) => ({ ...prev, email: undefined }));
                    }}
                    placeholder="Masukkan Email"
                    required
                    aria-invalid={Boolean(fieldErrors.email)}
                    aria-describedby="email-error"
                    className={`w-full px-4 py-3 rounded-xl border ${fieldErrors.email ? "border-red-400" : "border-gray-200"} text-sm text-[#0C0C20] placeholder-gray-400 focus:outline-none focus:border-[#D89201] focus:ring-2 focus:ring-[#D89201]/20 transition-all`}
                  />
                  {fieldErrors.email && (
                    <p id="email-error" className="mt-1 text-[11px] font-medium text-red-500">
                      {fieldErrors.email}
                    </p>
                  )}
                </div>

                {/* Field: Password */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label
                      htmlFor="password"
                      className="block text-xs font-bold text-[#0C0C20]"
                    >
                      Kata Sandi (Password) <span className="text-red-500">*</span>
                    </label>
                    <a
                      href="#"
                      onClick={(e) => {
                        e.preventDefault();
                        alert("Fitur reset password: Cek email Anda untuk tautan verifikasi.");
                      }}
                      className="text-xs font-semibold text-[#D89201] hover:underline"
                    >
                      Lupa password?
                    </a>
                  </div>
                  <div className="relative">
                    <input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        setFieldErrors((prev) => ({ ...prev, password: undefined }));
                      }}
                      placeholder="Masukkan Password"
                      required
                      aria-invalid={Boolean(fieldErrors.password)}
                      aria-describedby="password-error"
                      className={`w-full px-4 py-3 pr-24 rounded-xl border ${fieldErrors.password ? "border-red-400" : "border-gray-200"} text-sm text-[#0C0C20] placeholder-gray-400 focus:outline-none focus:border-[#D89201] focus:ring-2 focus:ring-[#D89201]/20 transition-all`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-gray-500 hover:text-[#0C0C20] flex items-center gap-1 px-1.5 py-1 rounded transition-colors"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                        className="w-4 h-4"
                      >
                        <path d="M10 12.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5z" />
                        <path
                          fillRule="evenodd"
                          d="M.664 10.59a1.651 1.651 0 010-1.186A10.004 10.004 0 0110 3c4.257 0 7.893 2.66 9.336 6.41.147.381.146.804 0 1.186A10.004 10.004 0 0110 17c-4.257 0-7.893-2.66-9.336-6.41zM14 10a4 4 0 11-8 0 4 4 0 018 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                      {showPassword ? "Sembunyikan" : "Tampilkan"}
                    </button>
                  </div>
                  {fieldErrors.password && (
                    <p id="password-error" className="mt-1 text-[11px] font-medium text-red-500">
                      {fieldErrors.password}
                    </p>
                  )}
                </div>

                {/* Checkbox: Remember Me */}
                <div className="flex items-center gap-2 pt-1">
                  <input
                    id="rememberMe"
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded border-gray-300 text-[#D89201] focus:ring-[#D89201] cursor-pointer"
                  />
                  <label
                    htmlFor="rememberMe"
                    className="text-xs font-medium text-[#0C0C20] cursor-pointer select-none"
                  >
                    Ingat saya di perangkat ini
                  </label>
                </div>

                {/* Submit CTA Button */}
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-[#D89201] hover:bg-[#FEC008] disabled:opacity-60 text-[#0C0C20] font-bold py-3.5 px-4 rounded-xl text-sm transition-all shadow-sm hover:shadow flex items-center justify-center gap-1.5 mt-2 cursor-pointer"
                >
                  {isLoading ? "Memverifikasi Akun..." : "Masuk ke SobatPodium ↗"}
                </button>
              </form>

              {/* Divider */}
              <div className="relative my-6 text-center">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-200" />
                </div>
                <span className="relative bg-white px-3 text-[10px] font-semibold text-gray-400 tracking-wider uppercase">
                  ATAU MASUK LEBIH CEPAT DENGAN
                </span>
              </div>

              {/* Social Login Options */}
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => alert("Simulasi login dengan akun Google Kampus.")}
                  className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-gray-200 hover:bg-gray-50 text-xs font-bold text-[#0C0C20] transition-colors cursor-pointer"
                >
                  <GoogleIcon className="w-4 h-4" />
                  <span>Google</span>
                </button>

                <button
                  type="button"
                  onClick={() => alert("Simulasi login dengan akun GitHub.")}
                  className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-gray-200 hover:bg-gray-50 text-xs font-bold text-[#0C0C20] transition-colors cursor-pointer"
                >
                  <GitHubIcon className="w-4 h-4" />
                  <span>GitHub</span>
                </button>
              </div>
            </div>

            {/* Bottom Switch to Register Link */}
            <p className="text-center text-xs text-gray-500 mt-6 pt-2">
              Belum punya akun?{" "}
              <Link
                href="/signup"
                className="font-bold text-[#D89201] hover:underline"
              >
                Daftar sekarang
              </Link>
            </p>
          </section>
        </div>
      </main>

      {/* Footer */}
      <footer className="text-center text-xs text-gray-400 py-3">
        © 2026 SobatPodium. Platform Agregator Kompetisi Mahasiswa Indonesia
      </footer>
    </div>
  );
}
