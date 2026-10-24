"use client";

import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SobatPodiumLogo } from "@/components/icons/AuthIcons";
import { User, Settings, LogOut, ChevronDown, ShieldCheck } from "lucide-react";

const LINKS = [
  { key: "dashboard", label: "Dashboard", href: "/dashboard" },
  { key: "lomba", label: "Lomba", href: "/competition" },
  { key: "matchmaking", label: "Matchmaking", href: "/matchmaking" },
  { key: "inbox", label: "Inbox", href: "/inbox" },
];

export default function Navbar({
  active = "dashboard",
  onNavigate,
  onCreateTeam,
  inboxCount = 3,
}) {
  const router = useRouter();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsProfileOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleLogout = () => {
    setIsProfileOpen(false);
    // Dummy logout: arahkan kembali ke rute /login
    router.push("/login");
  };

  return (
    <header className="sticky top-0 z-50 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
      <nav className="w-full flex items-center justify-between bg-white shadow-sm border border-gray-100 rounded-full px-6 py-3 relative">
        <Link href="/dashboard" className="flex items-center">
          <SobatPodiumLogo />
        </Link>

        {/* Center Navigation Links */}
        <div className="hidden md:flex items-center gap-7">
          {LINKS.map(({ key, label, href }) => {
            const isActive = key === active;
            return (
              <a
                key={key}
                href={href}
                onClick={
                  onNavigate &&
                  ((e) => {
                    e.preventDefault();
                    onNavigate(href);
                  })
                }
                className={`text-xs flex items-center gap-1.5 transition-colors ${
                  isActive
                    ? "font-bold text-[#0C0C20] underline decoration-[#D89201] decoration-2 underline-offset-8"
                    : "font-medium text-gray-500 hover:text-[#0C0C20]"
                }`}
              >
                <span>{label}</span>
                {isActive && (
                  <span className="w-1.5 h-1.5 rounded-[1px] bg-[#D89201] inline-block" />
                )}
                {key === "inbox" && inboxCount > 0 && (
                  <span className="text-[10px] font-bold text-rose-500 bg-rose-50 border border-rose-100 rounded-full px-1.5 py-0.2">
                    {inboxCount}
                  </span>
                )}
              </a>
            );
          })}
        </div>

        {/* Right Section: Buat Tim & Profile Avatar with Dropdown */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={
              onCreateTeam ||
              (() => alert("Fitur Buat Tim: Buka form inisiasi pembentukan tim."))
            }
            className="bg-[#0C0C20] hover:bg-[#D89201] text-white text-xs font-semibold px-4 py-2 rounded-full transition-colors whitespace-nowrap hidden sm:block cursor-pointer"
          >
            Buat Tim
          </button>

          {/* Profile Avatar Dropdown Anchor */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setIsProfileOpen(!isProfileOpen)}
              className="relative shrink-0 flex items-center gap-1 rounded-full p-0.5 hover:ring-2 hover:ring-[#D89201]/30 transition-all cursor-pointer focus:outline-none"
              title="Menu Profil"
            >
              <div className="w-8 h-8 rounded-full bg-[#FEDC8A] border-2 border-[#E5E7EB] overflow-hidden">
                <Image
                  src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80"
                  alt="Profile Daniartha"
                  width={32}
                  height={32}
                  className="w-full h-full object-cover"
                />
              </div>
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-[#10B981] border-2 border-white" />
            </button>

            {/* Profile Dropdown Menu */}
            {isProfileOpen && (
              <div className="absolute right-0 top-11 w-64 bg-white rounded-2xl shadow-xl border border-gray-100 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                {/* User Header */}
                <div className="px-4 py-3 border-b border-gray-100">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-full bg-[#FEDC8A] border border-amber-300 overflow-hidden shrink-0">
                      <Image
                        src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80"
                        alt="Profile Daniartha"
                        width={36}
                        height={36}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="overflow-hidden">
                      <div className="font-bold text-xs text-[#0C0C20] truncate">
                        Daniartha Wikus
                      </div>
                      <div className="text-[10px] text-gray-400 truncate">
                        daniartha@student.telkomuniversity.ac.id
                      </div>
                    </div>
                  </div>

                  <div className="mt-2.5 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#E6F9F0] border border-[#A7F3D0] text-[#10B981] text-[10px] font-semibold">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] animate-pulse" />
                    <span>Open to Collaborate</span>
                  </div>
                </div>

                {/* Menu Items */}
                <div className="py-1 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setIsProfileOpen(false);
                      alert("Membuka halaman Profil Mahasiswa.");
                    }}
                    className="w-full flex items-center gap-2.5 px-4 py-2 text-gray-700 hover:bg-gray-50 hover:text-[#0C0C20] transition-colors cursor-pointer text-left"
                  >
                    <User className="w-4 h-4 text-gray-400" />
                    <span>Profil Mahasiswa</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setIsProfileOpen(false);
                      alert("Membuka Pengaturan Akun.");
                    }}
                    className="w-full flex items-center gap-2.5 px-4 py-2 text-gray-700 hover:bg-gray-50 hover:text-[#0C0C20] transition-colors cursor-pointer text-left"
                  >
                    <Settings className="w-4 h-4 text-gray-400" />
                    <span>Pengaturan Akun</span>
                  </button>
                </div>

                {/* Logout Button */}
                <div className="border-t border-gray-100 pt-1 mt-1">
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer text-left"
                  >
                    <LogOut className="w-4 h-4 text-rose-500" />
                    <span>Keluar dari Akun</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
}
