"use client";

import { useEffect } from "react";

/** Panggil `onEscape` saat tombol Escape ditekan (untuk menutup modal via keyboard). */
export function useEscapeKey(onEscape) {
  useEffect(() => {
    const handler = (e) => {
      if (e.key === "Escape") onEscape?.();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onEscape]);
}
