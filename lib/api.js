// ============================================================
// SOBATPODIUM — CENTRALIZED REST API CLIENT & SESSION MANAGER
// Terhubung ke Backend NestJS (be-web-sobat-podium)
// Kontrak: docs/api_endpoints.md di repo backend
// - Auth: JWT accessToken (Bearer) + refreshToken sekali pakai (rotasi)
// - Identitas user selalu dari token (endpoint "/me", tanpa userId di body)
// - Daftar ber-pagination mengembalikan { data, meta }
// ============================================================

// Default: backend lokal. Ganti lewat NEXT_PUBLIC_API_URL (lihat .env.example)
// untuk memakai API yang sudah di-deploy, mis. https://<host-backend>/api
export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api"
).replace(/\/+$/, "");

export const TOKEN_STORAGE_KEY = "sobatpodium_token";
export const REFRESH_TOKEN_STORAGE_KEY = "sobatpodium_refresh_token";
export const USER_STORAGE_KEY = "sobatpodium_user";
export const AUTH_CHANGE_EVENT = "sobatpodium_auth_change";

// ------------------------------------------------------------
// 1. SESSION & TOKEN STORAGE HELPERS
// ------------------------------------------------------------

function readStorage(key) {
  if (typeof window === "undefined") return null;
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function notifyAuthChange() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
}

export function getStoredToken() {
  return readStorage(TOKEN_STORAGE_KEY);
}

export function getStoredRefreshToken() {
  return readStorage(REFRESH_TOKEN_STORAGE_KEY);
}

export function getStoredUser() {
  const raw = readStorage(USER_STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function isAuthenticated() {
  return Boolean(getStoredToken());
}

/** ID user yang sedang login (dari sesi lokal), atau null bila belum login. */
export function getCurrentUserId() {
  const user = getStoredUser();
  return user?.id ? Number(user.id) : null;
}

export function isOrganizer(user = getStoredUser()) {
  return user?.role === "organizer";
}

/** Simpan hasil login/signup/refresh: { accessToken, refreshToken, user } */
export function setAuthSession({ accessToken, refreshToken, user } = {}) {
  if (typeof window === "undefined") return;
  try {
    if (accessToken) localStorage.setItem(TOKEN_STORAGE_KEY, accessToken);
    if (refreshToken)
      localStorage.setItem(REFRESH_TOKEN_STORAGE_KEY, refreshToken);
    if (user) localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
    notifyAuthChange();
  } catch {
    // Abaikan error kuota storage
  }
}

export function updateStoredUser(partialUser) {
  if (typeof window === "undefined" || !partialUser) return null;
  try {
    const current = getStoredUser() || {};
    const merged = { ...current, ...partialUser };
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(merged));
    notifyAuthChange();
    return merged;
  } catch {
    return null;
  }
}

export function clearAuthSession() {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(REFRESH_TOKEN_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
    notifyAuthChange();
  } catch {
    // Abaikan error storage
  }
}

/** Arahkan ke /login (dipakai saat sesi habis) dengan path asal sebagai ?next= */
export function redirectToLogin() {
  if (typeof window === "undefined") return;
  const { pathname, search } = window.location;
  if (pathname.startsWith("/login") || pathname.startsWith("/signup")) return;
  const next = encodeURIComponent(`${pathname}${search}`);
  window.location.replace(`/login?next=${next}`);
}

// ------------------------------------------------------------
// 2. CORE HTTP FETCH WRAPPER (dengan auto refresh token)
// ------------------------------------------------------------

function buildQueryString(params = {}) {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      searchParams.append(key, String(value));
    }
  });
  const qs = searchParams.toString();
  return qs ? `?${qs}` : "";
}

/** Error validasi BE: { errors: [{ field, message }] } → { field: message } */
export function getFieldErrors(error) {
  const list = error?.data?.errors;
  if (!Array.isArray(list)) return {};
  return list.reduce((acc, item) => {
    if (item?.field && !acc[item.field]) acc[item.field] = item.message;
    return acc;
  }, {});
}

function extractErrorMessage(payload, statusText) {
  if (!payload) return statusText || "Terjadi kesalahan pada server";
  if (typeof payload === "string") return payload || statusText;
  if (Array.isArray(payload.errors) && payload.errors.length > 0) {
    return payload.errors
      .map((e) => e?.message || JSON.stringify(e))
      .join(", ");
  }
  if (Array.isArray(payload.message)) return payload.message.join(", ");
  if (typeof payload.message === "string") return payload.message;
  return statusText || "Terjadi kesalahan pada server";
}

async function rawFetch(endpoint, options = {}, token) {
  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const fetchConfig = {
    ...options,
    headers,
    body:
      options.body && typeof options.body !== "string"
        ? JSON.stringify(options.body)
        : options.body,
  };

  // Di browser lewat proxy Next.js (/api/...) agar bebas CORS,
  // fallback ke API_BASE_URL langsung bila proxy tidak tersedia.
  const urlsToTry =
    typeof window !== "undefined"
      ? [`/api${endpoint}`, `${API_BASE_URL}${endpoint}`]
      : [`${API_BASE_URL}${endpoint}`];

  let lastError = null;
  for (const url of urlsToTry) {
    try {
      const response = await fetch(url, fetchConfig);
      const contentType = response.headers.get("content-type") || "";
      const data = contentType.includes("application/json")
        ? await response.json()
        : await response.text();
      return { response, data };
    } catch (err) {
      // Error jaringan → coba URL berikutnya
      lastError = err;
    }
  }

  const networkError = new Error(
    `Tidak dapat terhubung ke server API (${API_BASE_URL}). Pastikan backend berjalan dan NEXT_PUBLIC_API_URL / BACKEND_URL sudah benar.`
  );
  networkError.status = 0;
  networkError.cause = lastError;
  throw networkError;
}

// Satu proses refresh untuk banyak request paralel yang sama-sama mendapat 401
let refreshPromise = null;

async function refreshAccessToken() {
  const refreshToken = getStoredRefreshToken();
  if (!refreshToken) return null;

  if (!refreshPromise) {
    refreshPromise = rawFetch("/auth/refresh", {
      method: "POST",
      body: { refreshToken },
    })
      .then(({ response, data }) => {
        if (!response.ok || !data?.accessToken) return null;
        setAuthSession({
          accessToken: data.accessToken,
          refreshToken: data.refreshToken,
        });
        return data.accessToken;
      })
      .catch(() => null)
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

/**
 * Request ke backend.
 * options.auth: "optional" (default) kirim token bila ada,
 *               "none" jangan kirim token (login/signup/refresh).
 */
export async function apiRequest(endpoint, options = {}) {
  const { auth = "optional", ...fetchOptions } = options;
  const cleanEndpoint = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
  const token = auth === "none" ? null : getStoredToken();

  let { response, data } = await rawFetch(cleanEndpoint, fetchOptions, token);

  // Access token kedaluwarsa → refresh sekali → ulangi request
  if (response.status === 401 && token) {
    const newToken = await refreshAccessToken();
    if (newToken) {
      ({ response, data } = await rawFetch(
        cleanEndpoint,
        fetchOptions,
        newToken
      ));
    }
    if (response.status === 401) {
      clearAuthSession();
      redirectToLogin();
    }
  }

  if (!response.ok) {
    const error = new Error(extractErrorMessage(data, response.statusText));
    error.status = response.status;
    error.data = data;
    error.fieldErrors = getFieldErrors(error);
    throw error;
  }

  return data;
}

/** Normalisasi respons list: mendukung { data, meta } maupun array biasa */
export function unwrapList(res) {
  if (Array.isArray(res)) {
    return {
      data: res,
      meta: { page: 1, limit: res.length, total: res.length, totalPages: 1 },
    };
  }
  return {
    data: Array.isArray(res?.data) ? res.data : [],
    meta: res?.meta || { page: 1, limit: 0, total: 0, totalPages: 1 },
  };
}

// ------------------------------------------------------------
// 3. MODUL 1: AUTENTIKASI (US-01 — /api/auth)
// ------------------------------------------------------------

function persistAuthResponse(res) {
  const accessToken = res?.accessToken || res?.token;
  if (accessToken && res?.user) {
    setAuthSession({
      accessToken,
      refreshToken: res.refreshToken,
      user: res.user,
    });
  }
  return res;
}

export const authApi = {
  async signup(payload) {
    const res = await apiRequest("/auth/signup", {
      method: "POST",
      body: payload,
      auth: "none",
    });
    return persistAuthResponse(res);
  },

  async login({ email, password }) {
    const res = await apiRequest("/auth/login", {
      method: "POST",
      body: { email, password },
      auth: "none",
    });
    return persistAuthResponse(res);
  },

  async refresh() {
    return refreshAccessToken();
  },

  async getMe() {
    const user = await apiRequest("/auth/me", { method: "GET" });
    if (user?.id) updateStoredUser(user);
    return user;
  },

  async logout() {
    const refreshToken = getStoredRefreshToken();
    try {
      if (refreshToken) {
        await apiRequest("/auth/logout", {
          method: "POST",
          body: { refreshToken },
          auth: "none",
        });
      }
    } finally {
      clearAuthSession();
    }
  },

  async logoutAll() {
    try {
      return await apiRequest("/auth/logout-all", { method: "POST" });
    } finally {
      clearAuthSession();
    }
  },
};

// ------------------------------------------------------------
// 4. MODUL 2: DASHBOARD OVERVIEW (US-02 — /api/dashboard)
// ------------------------------------------------------------

export const dashboardApi = {
  async getOverview() {
    return apiRequest("/dashboard", { method: "GET" });
  },
};

// ------------------------------------------------------------
// 5. MODUL 3: AGGREGATOR & DETAIL LOMBA (US-03 — /api/lomba)
// ------------------------------------------------------------

export const competitionsApi = {
  /** filters: { category, level, search, urgentOnly, includeExpired, page, limit } */
  async getAll(filters = {}) {
    const qs = buildQueryString(filters);
    return apiRequest(`/lomba${qs}`, { method: "GET" });
  },

  async getCategories() {
    return apiRequest("/lomba/categories", { method: "GET" });
  },

  async getById(id) {
    return apiRequest(`/lomba/${id}`, { method: "GET" });
  },

  async getRecommendations(id, { limit, openOnly } = {}) {
    const qs = buildQueryString({ limit, openOnly });
    return apiRequest(`/lomba/${id}/recommendations${qs}`, { method: "GET" });
  },

  async getSaved() {
    return apiRequest("/lomba/saved", { method: "GET" });
  },

  async save(competitionId) {
    return apiRequest(`/lomba/${competitionId}/save`, { method: "POST" });
  },

  async unsave(competitionId) {
    return apiRequest(`/lomba/${competitionId}/save`, { method: "DELETE" });
  },

  // --- Organizer only ---
  async create(payload) {
    return apiRequest("/lomba", { method: "POST", body: payload });
  },

  async update(id, payload) {
    return apiRequest(`/lomba/${id}`, { method: "PATCH", body: payload });
  },

  async remove(id) {
    return apiRequest(`/lomba/${id}`, { method: "DELETE" });
  },
};

// ------------------------------------------------------------
// 6. MODUL 4: MATCHMAKING MAHASISWA (US-05 — /api/matchmaking)
// ------------------------------------------------------------

export const matchmakingApi = {
  /** filters: { skill, faculty, role, search, openOnly, page, limit } */
  async getCandidates(filters = {}) {
    const qs = buildQueryString(filters);
    return apiRequest(`/matchmaking${qs}`, { method: "GET" });
  },

  async getFilters() {
    return apiRequest("/matchmaking/filters", { method: "GET" });
  },
};

// ------------------------------------------------------------
// 6b. AI TEAMMATE MATCHER (US-05.1 — Route Handler Next.js /api/ai)
// Diproses di server Next.js (app/api/ai/teammate-match) memakai Groq,
// sehingga GROQ_API_KEY tidak pernah terkirim ke browser.
// ------------------------------------------------------------

export const aiApi = {
  /** { query, openOnly } → { summary, matches: [{ candidate, matchScore, reason, suggestedRole, highlights }] } */
  async matchTeammates({ query, openOnly = false }) {
    return apiRequest("/ai/teammate-match", {
      method: "POST",
      body: { query, openOnly: Boolean(openOnly) },
    });
  },
};

// ------------------------------------------------------------
// 7. MODUL 5: PROFIL, SKILL & PORTOFOLIO (US-04 — /api/profil)
// ------------------------------------------------------------

function syncSelf(updated) {
  if (updated?.id) updateStoredUser(updated);
  return updated;
}

export const profilApi = {
  async getMyProfile() {
    return apiRequest("/profil/me", { method: "GET" });
  },

  async getProfile(userId) {
    return apiRequest(`/profil/${userId}`, { method: "GET" });
  },

  async updateProfile(payload) {
    const updated = await apiRequest("/profil/me", {
      method: "PATCH",
      body: payload,
    });
    return syncSelf(updated);
  },

  async updateSkills(skills) {
    const updated = await apiRequest("/profil/me/skills", {
      method: "PUT",
      body: { skills },
    });
    return syncSelf(updated);
  },

  async updatePortfolio(portfolioLinks) {
    const updated = await apiRequest("/profil/me/portfolio", {
      method: "PUT",
      body: { portfolioLinks },
    });
    return syncSelf(updated);
  },

  async toggleAvailability(openToCollaborate) {
    const updated = await apiRequest("/profil/me/availability", {
      method: "PATCH",
      body: { openToCollaborate: Boolean(openToCollaborate) },
    });
    return syncSelf(updated);
  },
};

// ------------------------------------------------------------
// 8. MODUL 6: UNDANGAN FORMAL & INBOX (US-06 — /api/invitations & /api/inbox)
// ------------------------------------------------------------

export const invitationsApi = {
  async getFormOptions() {
    return apiRequest("/invitations/form-options", { method: "GET" });
  },

  /** status opsional: "pending" | "accepted" | "rejected" */
  async getInbox(status) {
    const qs = buildQueryString({ status });
    return apiRequest(`/inbox${qs}`, { method: "GET" });
  },

  async sendInvitation({ receiverId, competitionId, role, message }) {
    return apiRequest("/invitations", {
      method: "POST",
      body: {
        receiverId: Number(receiverId),
        competitionId: Number(competitionId),
        role,
        message,
      },
    });
  },

  async respondInvitation(invitationId, status) {
    const res = await apiRequest(`/invitations/${invitationId}/respond`, {
      method: "PATCH",
      body: { status },
    });
    if (res?.receiverOpenToCollaborateDisabled) {
      updateStoredUser({ openToCollaborate: false });
    }
    return res;
  },

  async cancelInvitation(invitationId) {
    return apiRequest(`/invitations/${invitationId}`, { method: "DELETE" });
  },
};

/** Isi placeholder template undangan dari BE */
export function fillInvitationTemplate(template = "", values = {}) {
  return template
    .replaceAll("{receiverName}", values.receiverName || "Rekan")
    .replaceAll("{competitionTitle}", values.competitionTitle || "lomba ini")
    .replaceAll("{role}", values.role || "anggota tim");
}

// ------------------------------------------------------------
// 9. MODUL 7: RAPOR KOLABORASI / PEER REVIEW (US-07 — /api/reviews)
// ------------------------------------------------------------

export const reviewsApi = {
  async getByUser(userId) {
    return apiRequest(`/reviews/user/${userId}`, { method: "GET" });
  },

  async getTeammates() {
    return apiRequest("/reviews/teammates", { method: "GET" });
  },

  async createReview({ revieweeId, competitionId, roleInTeam, rating, comment }) {
    return apiRequest("/reviews", {
      method: "POST",
      body: {
        revieweeId: Number(revieweeId),
        competitionId: Number(competitionId),
        roleInTeam,
        rating: Number(rating),
        comment,
      },
    });
  },
};

// ------------------------------------------------------------
// 10. FORMAT HELPERS (dipakai lintas halaman)
// ------------------------------------------------------------

export function formatDate(value, options) {
  if (!value) return "-";
  return new Date(value).toLocaleDateString(
    "id-ID",
    options || { day: "numeric", month: "long", year: "numeric" }
  );
}

/** Label hitung mundur dari objek lomba (FR-3) */
export function getCountdownLabel(comp) {
  if (!comp) return "";
  if (comp.isExpired) return "Ditutup";
  if (typeof comp.daysRemaining === "number" && comp.daysRemaining >= 1) {
    return `Sisa ${comp.daysRemaining} Hari`;
  }
  if (typeof comp.hoursRemaining === "number") {
    return `Sisa ${Math.max(1, comp.hoursRemaining)} Jam`;
  }
  return "Segera Ditutup";
}

export function formatRating(value) {
  const num = Number(value);
  return Number.isFinite(num) ? num.toFixed(1) : "0.0";
}
