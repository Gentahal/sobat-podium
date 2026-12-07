"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { SobatPodiumLogo } from "@/components/icons/AuthIcons";
import {
  AUTH_CHANGE_EVENT,
  authApi,
  getStoredUser,
  invitationsApi,
  isAuthenticated,
} from "@/lib/api";

const LINKS = [
  { key: "dashboard", label: "Dashboard", href: "/dashboard" },
  { key: "competition", label: "Competition", href: "/competition" },
  { key: "matchmaking", label: "Matchmaking", href: "/matchmaking" },
  { key: "inbox", label: "Inbox", href: "/inbox" },
];

const DEFAULT_AVATAR =
  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80";

export default function Navbar({
  active,
  onNavigate,
  inboxCount,
}) {
  const pathname = usePathname();
  const [user, setUser] = useState(null);
  const [liveInboxCount, setLiveInboxCount] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const syncFromStorage = () => {
      if (!isMounted) return;
      setUser(getStoredUser());
    };

    syncFromStorage();
    window.addEventListener(AUTH_CHANGE_EVENT, syncFromStorage);
    window.addEventListener("storage", syncFromStorage);

    if (!isAuthenticated()) {
      return () => {
        isMounted = false;
        window.removeEventListener(AUTH_CHANGE_EVENT, syncFromStorage);
        window.removeEventListener("storage", syncFromStorage);
      };
    }

    // Sinkronkan data sesi (GET /auth/me) agar avatar & status selalu terbaru
    authApi.getMe().catch(() => {});

    invitationsApi
      .getInbox("pending")
      .then((res) => {
        if (isMounted && typeof res?.summary?.pendingIncomingCount === "number") {
          setLiveInboxCount(res.summary.pendingIncomingCount);
        }
      })
      .catch(() => {});

    return () => {
      isMounted = false;
      window.removeEventListener(AUTH_CHANGE_EVENT, syncFromStorage);
      window.removeEventListener("storage", syncFromStorage);
    };
  }, [pathname]);

  const badgeCount =
    typeof inboxCount === "number"
      ? inboxCount
      : typeof liveInboxCount === "number"
      ? liveInboxCount
      : 0;

  const isOpenToCollab = user?.openToCollaborate ?? true;
  const avatarSrc = user?.avatarUrl || DEFAULT_AVATAR;

  // Check state aktif untuk button 'Buat Tim'
  const isBuatTimActive = active
    ? active === "buat-tim"
    : pathname === "/buat-tim" || pathname?.startsWith("/buat-tim/");

  // Check state aktif untuk button profile
  const isProfileActive = active
    ? active === "profil"
    : pathname === "/profil" || pathname?.startsWith("/profil/");

  return (
    <header className="sticky top-0 z-50 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-4">
      <nav className="w-full flex items-center justify-between bg-white shadow-sm border border-[#E5E7EB] rounded-full px-6 py-3">
        <SobatPodiumLogo />

        <div className="hidden md:flex items-center gap-6">
          {LINKS.map(({ key, label, href }) => {
            const isActive = active
              ? key === active || (key === "competition" && active === "lomba")
              : pathname === href || pathname?.startsWith(`${href}/`);
            return (
              <Link
                key={key}
                href={href}
                onClick={
                  onNavigate
                    ? (e) => {
                        e.preventDefault();
                        onNavigate(href);
                      }
                    : undefined
                }
                className={`text-xs flex items-center gap-1.5 transition-colors ${
                  isActive
                    ? "font-semibold text-[#0C0C20] underline decoration-[#D89201] decoration-2 underline-offset-8"
                    : "font-medium text-[#6B7280] hover:text-[#0C0C20]"
                }`}
              >
                {label}
                {isActive && (
                  <span className="w-1.5 h-1.5 rounded-full bg-[#D89201]" />
                )}
                {key === "inbox" && badgeCount > 0 && (
                  <span className="text-[10px] text-red-500 bg-red-50 rounded-full px-1.5">
                    {badgeCount}
                  </span>
                )}
              </Link>
            );
          })}
        </div>

        <div className="flex items-center gap-3">
          {/* Tombol menu khusus mobile: link navigasi utama disembunyikan di < md */}
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label={menuOpen ? "Tutup menu" : "Buka menu"}
            aria-expanded={menuOpen}
            className="md:hidden relative w-8 h-8 rounded-full border border-[#E5E7EB] flex items-center justify-center text-[#0C0C20] hover:border-[#D89201] transition-colors cursor-pointer"
          >
            {menuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            {!menuOpen && badgeCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-red-500 border-2 border-white" />
            )}
          </button>
          <Link
            href="/buat-tim"
            onClick={
              onNavigate
                ? (e) => {
                    e.preventDefault();
                    onNavigate("/buat-tim");
                  }
                : undefined
            }
            className={`${
              isBuatTimActive
                ? "bg-[#D89201]"
                : "bg-[#0C0C20] hover:bg-[#D89201]"
            } text-white text-xs font-semibold px-4 py-2 rounded-full transition-colors whitespace-nowrap hidden sm:block`}
          >
            Buat Tim
          </Link>
          <Link
            href="/profil"
            aria-label="Buka profil saya"
            title={user?.name ? `Profil ${user.name}` : "Buka profil saya"}
            onClick={
              onNavigate
                ? (e) => {
                    e.preventDefault();
                    onNavigate("/profil");
                  }
                : undefined
            }
            className="relative shrink-0 rounded-full transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D89201]"
          >
            <div
              className={`w-8 h-8 rounded-full bg-[#FEDC8A] border-2 transition-colors overflow-hidden ${
                isProfileActive
                  ? "border-[#D89201] ring-2 ring-[#D89201]/30"
                  : "border-[#E5E7EB] hover:border-[#D89201]"
              }`}
            >
              <Image
                src={avatarSrc}
                alt={user?.name || "Profile"}
                width={32}
                height={32}
                unoptimized={avatarSrc.includes("dicebear.com")}
                className="w-full h-full object-cover"
              />
            </div>
            <span
              className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-white ${
                isOpenToCollab ? "bg-[#10B981]" : "bg-gray-400"
              }`}
            />
          </Link>
        </div>
      </nav>

      {menuOpen && (
        <div className="md:hidden mt-2 bg-white shadow-sm border border-[#E5E7EB] rounded-3xl p-3 flex flex-col gap-1">
          {[...LINKS, { key: "buat-tim", label: "Buat Tim", href: "/buat-tim" }].map(
            ({ key, label, href }) => {
              const isActive = pathname === href || pathname?.startsWith(`${href}/`);
              return (
                <Link
                  key={key}
                  href={href}
                  onClick={(e) => {
                    setMenuOpen(false);
                    if (onNavigate) {
                      e.preventDefault();
                      onNavigate(href);
                    }
                  }}
                  className={`flex items-center justify-between px-4 py-2.5 rounded-2xl text-xs transition-colors ${
                    isActive
                      ? "bg-[#FEDC8A] font-semibold text-[#0C0C20]"
                      : "font-medium text-[#6B7280] hover:bg-gray-50 hover:text-[#0C0C20]"
                  }`}
                >
                  {label}
                  {key === "inbox" && badgeCount > 0 && (
                    <span className="text-[10px] text-red-500 bg-red-50 rounded-full px-1.5">
                      {badgeCount}
                    </span>
                  )}
                </Link>
              );
            }
          )}
        </div>
      )}
    </header>
  );
}
