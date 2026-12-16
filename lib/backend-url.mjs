// ============================================================
// SOBATPODIUM — RESOLVER URL BACKEND (sisi server / next.config)
// Default tetap localhost. Untuk memakai API yang sudah di-deploy cukup
// isi SALAH SATU env berikut (lihat .env.example):
//   NEXT_PUBLIC_API_URL = https://<host-backend>/api   (disarankan, satu variabel)
//   BACKEND_URL         = https://<host-backend>       (opsional, menimpa yang di atas)
// ============================================================

export const LOCAL_BACKEND_URL = "http://localhost:3001";

const clean = (value) => (value ?? "").trim().replace(/\/+$/, "");

/** Origin backend tanpa suffix `/api`, dipakai proxy rewrite & route handler. */
export function resolveBackendUrl(env = process.env) {
  const backend = clean(env.BACKEND_URL);
  if (backend) return backend;

  const apiUrl = clean(env.NEXT_PUBLIC_API_URL).replace(/\/api$/, "");
  if (apiUrl) return apiUrl;

  return LOCAL_BACKEND_URL;
}
