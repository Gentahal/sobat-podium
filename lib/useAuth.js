"use client";

import { useEffect, useState } from "react";
import {
  AUTH_CHANGE_EVENT,
  getStoredUser,
  isAuthenticated,
  redirectToLogin,
} from "@/lib/api";

/**
 * Hook sesi login.
 * - required=true: halaman wajib login, otomatis redirect ke /login bila belum ada token.
 * Mengembalikan { user, ready } — `ready` true setelah sesi dibaca dari localStorage.
 */
export function useAuth({ required = true } = {}) {
  const [state, setState] = useState({ user: null, ready: false });

  useEffect(() => {
    const sync = () => {
      setState({ user: getStoredUser(), ready: true });
    };

    if (required && !isAuthenticated()) {
      redirectToLogin();
      return undefined;
    }

    sync();
    window.addEventListener(AUTH_CHANGE_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(AUTH_CHANGE_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, [required]);

  return state;
}
