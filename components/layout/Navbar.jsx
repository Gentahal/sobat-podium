"use client";
import { useEffect, useState } from "react";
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

export default function Navbar({ active, onNavigate, inboxCount }) {
  const pathname = usePathname();
  const [user, setUser] = useState(null);
  const [liveInboxCount, setLiveInboxCount] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [failedAvatarUrl, setFailedAvatarUrl] = useState(null);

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

    authApi.getMe().catch(() => {});

    invitationsApi
      .getInbox("pending")
      .then((res) => {
        if (
          isMounted &&
          typeof res?.summary?.pendingIncomingCount === "number"
        ) {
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
  const avatarSrc =
    user?.avatarUrl && failedAvatarUrl !== user.avatarUrl
      ? user.avatarUrl
      : DEFAULT_AVATAR;

  const isBuatTimActive = active
    ? active === "buat-tim"
    : pathname === "/buat-tim" || pathname?.startsWith("/buat-tim/");

  const isProfileActive = active
    ? active === "profil"
    : pathname === "/profil" || pathname?.startsWith("/profil/");

  return (
    <header className="sticky top-0 z-50 mx-auto w-full max-w-7xl px-4 pt-4 sm:px-6 lg:px-8">
      <nav className="flex w-full items-center justify-between rounded-full border border-[#E5E7EB] bg-white px-6 py-3 shadow-sm">
        <SobatPodiumLogo />

        <div className="hidden items-center gap-6 md:flex">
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
                className={`flex items-center gap-1.5 text-xs transition-colors ${
                  isActive
                    ? "font-semibold text-[#0C0C20] underline decoration-[#D89201] decoration-2 underline-offset-8"
                    : "font-medium text-[#6B7280] hover:text-[#0C0C20]"
                }`}
              >
                {label}
                {isActive && (
                  <span className="h-1.5 w-1.5 rounded-full bg-[#D89201]" />
                )}
                {key === "inbox" && badgeCount > 0 && (
                  <span className="rounded-full bg-red-50 px-1.5 text-[10px] text-red-500">
                    {badgeCount}
                  </span>
                )}
              </Link>
            );
          })}
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label={menuOpen ? "Tutup menu" : "Buka menu"}
            aria-expanded={menuOpen}
            className="relative flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#E5E7EB] text-[#0C0C20] transition-colors hover:border-[#D89201] md:hidden"
          >
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            {!menuOpen && badgeCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-red-500" />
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
            } hidden whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold text-white transition-colors sm:block`}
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
              className={`h-8 w-8 overflow-hidden rounded-full border-2 bg-[#FEDC8A] transition-colors ${
                isProfileActive
                  ? "border-[#D89201] ring-2 ring-[#D89201]/30"
                  : "border-[#E5E7EB] hover:border-[#D89201]"
              }`}
            >
              <img
                src={avatarSrc}
                alt={user?.name || "Profile"}
                onError={() => setFailedAvatarUrl(user?.avatarUrl || null)}
                className="h-full w-full object-cover"
              />
            </div>
            <span
              className={`absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white ${
                isOpenToCollab ? "bg-[#10B981] animate-pulse" : "bg-gray-400"
              }`}
            />
          </Link>
        </div>
      </nav>

      {menuOpen && (
        <div className="mt-2 flex flex-col gap-1 rounded-3xl border border-[#E5E7EB] bg-white p-3 shadow-sm md:hidden">
          {[
            ...LINKS,
            { key: "buat-tim", label: "Buat Tim", href: "/buat-tim" },
          ].map(({ key, label, href }) => {
            const isActive =
              pathname === href || pathname?.startsWith(`${href}/`);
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
                className={`flex items-center justify-between rounded-2xl px-4 py-2.5 text-xs transition-colors ${
                  isActive
                    ? "bg-[#FEDC8A] font-semibold text-[#0C0C20]"
                    : "font-medium text-[#6B7280] hover:bg-gray-50 hover:text-[#0C0C20]"
                }`}
              >
                {label}
                {key === "inbox" && badgeCount > 0 && (
                  <span className="rounded-full bg-red-50 px-1.5 text-[10px] text-red-500">
                    {badgeCount}
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      )}
    </header>
  );
}