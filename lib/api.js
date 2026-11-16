// ============================================================
// SOBATPODIUM — CENTRALIZED REST API CLIENT & SESSION MANAGER
// Terhubung ke Backend NestJS (be-web-sobat-podium)
// Base URL Default: http://localhost:3001/api (atau via Next.js Rewrite /api)
// ============================================================

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api";

export const TOKEN_STORAGE_KEY = "sobatpodium_token";
export const USER_STORAGE_KEY = "sobatpodium_user";
export const AUTH_CHANGE_EVENT = "sobatpodium_auth_change";

// ------------------------------------------------------------
// 1. SESSION & TOKEN STORAGE HELPERS
// ------------------------------------------------------------

export function getStoredToken() {
  if (typeof window === "undefined") return null;
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function getStoredUser() {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

/**
 * Mengambil ID pengguna aktif dari sesi login, atau fallback ke ID 1 (Dimas Pratama - Akun Demo Seed)
 */
export function getCurrentUserId() {
  const user = getStoredUser();
  return user?.id ? Number(user.id) : 1;
}

export function setAuthSession(token, user) {
  if (typeof window === "undefined") return;
  try {
    if (token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
    }
    if (user) {
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
    }
    window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
  } catch {
    // Ignore storage quota errors
  }
}

export function updateStoredUser(partialUser) {
  if (typeof window === "undefined") return null;
  try {
    const current = getStoredUser() || {};
    const merged = { ...current, ...partialUser };
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(merged));
    window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
    return merged;
  } catch {
    return null;
  }
}

export function clearAuthSession() {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
    window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
  } catch {
    // Ignore storage errors
  }
}

// ------------------------------------------------------------
// 2. CORE HTTP FETCH WRAPPER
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

function extractErrorMessage(payload, statusText) {
  if (!payload) return statusText || "Terjadi kesalahan pada server";
  if (typeof payload === "string") return payload;
  if (Array.isArray(payload.message)) return payload.message.join(", ");
  if (typeof payload.message === "string") return payload.message;
  if (Array.isArray(payload.errors) && payload.errors.length > 0) {
    return payload.errors
      .map((e) => e?.message || JSON.stringify(e))
      .join(", ");
  }
  return statusText || "Terjadi kesalahan pada server";
}

export async function apiRequest(endpoint, options = {}) {
  const cleanEndpoint = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
  const token = getStoredToken();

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

  // Coba lewat proxy Next.js (/api/...) terlebih dahulu di browser agar bebas masalah CORS,
  // lalu fallback ke API_BASE_URL langsung jika diperlukan.
  const urlsToTry =
    typeof window !== "undefined"
      ? [`/api${cleanEndpoint}`, `${API_BASE_URL}${cleanEndpoint}`]
      : [`${API_BASE_URL}${cleanEndpoint}`];

  let lastError = null;

  for (const url of urlsToTry) {
    try {
      const response = await fetch(url, fetchConfig);
      const contentType = response.headers.get("content-type") || "";
      const data = contentType.includes("application/json")
        ? await response.json()
        : await response.text();

      if (!response.ok) {
        const message = extractErrorMessage(data, response.statusText);
        const error = new Error(message);
        error.status = response.status;
        error.data = data;
        throw error;
      }

      return data;
    } catch (err) {
      lastError = err;
      // Jika error dari HTTP response (misal 400, 401, 404, 409), langsung lempar tanpa retry URL kedua
      if (err?.status) {
        throw err;
      }
    }
  }

  throw lastError || new Error("Tidak dapat terhubung ke server API lokal");
}

// ------------------------------------------------------------
// 3. MODUL 1: AUTENTIKASI (US-01 — /api/auth)
// ------------------------------------------------------------

export const authApi = {
  async signup(payload) {
    const res = await apiRequest("/auth/signup", {
      method: "POST",
      body: payload,
    });
    if (res?.token && res?.user) {
      setAuthSession(res.token, res.user);
    }
    return res;
  },

  async login({ email, password }) {
    const res = await apiRequest("/auth/login", {
      method: "POST",
      body: { email, password },
    });
    if (res?.token && res?.user) {
      setAuthSession(res.token, res.user);
    }
    return res;
  },

  async logout() {
    try {
      await apiRequest("/auth/logout", { method: "POST" });
    } finally {
      clearAuthSession();
    }
  },

  async getMe() {
    const user = await apiRequest("/auth/me", { method: "GET" });
    if (user?.id) {
      updateStoredUser(user);
    }
    return user;
  },
};

// ------------------------------------------------------------
// 4. MODUL 2: DASHBOARD OVERVIEW (US-02 — /api/dashboard)
// ------------------------------------------------------------

export const dashboardApi = {
  async getOverview(userId = getCurrentUserId()) {
    return apiRequest(`/dashboard/${userId}`, { method: "GET" });
  },
};

// ------------------------------------------------------------
// 5. MODUL 3: AGGREGATOR & DETAIL LOMBA (US-03 — /api/lomba)
// ------------------------------------------------------------

export const competitionsApi = {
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

  async getRecommendations(id, excludeUserId) {
    const qs = buildQueryString({ excludeUserId });
    return apiRequest(`/lomba/${id}/recommendations${qs}`, { method: "GET" });
  },

  async getSaved(userId = getCurrentUserId()) {
    return apiRequest(`/lomba/saved/${userId}`, { method: "GET" });
  },

  async save(competitionId, userId = getCurrentUserId()) {
    return apiRequest(`/lomba/${competitionId}/save`, {
      method: "POST",
      body: { userId: Number(userId) },
    });
  },

  async unsave(competitionId, userId = getCurrentUserId()) {
    return apiRequest(`/lomba/${competitionId}/save/${userId}`, {
      method: "DELETE",
    });
  },

  async create(payload) {
    return apiRequest("/lomba", {
      method: "POST",
      body: payload,
    });
  },

  async update(id, payload) {
    return apiRequest(`/lomba/${id}`, {
      method: "PATCH",
      body: payload,
    });
  },

  async remove(id) {
    return apiRequest(`/lomba/${id}`, {
      method: "DELETE",
    });
  },
};

// ------------------------------------------------------------
// 6. MODUL 4: MATCHMAKING MAHASISWA (US-05 — /api/matchmaking)
// ------------------------------------------------------------

export const matchmakingApi = {
  async getCandidates(filters = {}) {
    const qs = buildQueryString(filters);
    return apiRequest(`/matchmaking${qs}`, { method: "GET" });
  },

  async getFilters() {
    return apiRequest("/matchmaking/filters", { method: "GET" });
  },
};

// ------------------------------------------------------------
// 7. MODUL 5: PROFIL PUBLIK, SKILL & PORTOFOLIO (US-04 — /api/profil)
// ------------------------------------------------------------

export const profilApi = {
  async getProfile(userId = getCurrentUserId()) {
    return apiRequest(`/profil/${userId}`, { method: "GET" });
  },

  async updateProfile(userId, payload) {
    const updated = await apiRequest(`/profil/${userId}`, {
      method: "PATCH",
      body: payload,
    });
    if (Number(userId) === getCurrentUserId()) {
      updateStoredUser(updated);
    }
    return updated;
  },

  async updateSkills(userId, skills) {
    const updated = await apiRequest(`/profil/${userId}/skills`, {
      method: "PUT",
      body: { skills },
    });
    if (Number(userId) === getCurrentUserId()) {
      updateStoredUser(updated);
    }
    return updated;
  },

  async updatePortfolio(userId, portfolioLinks) {
    const updated = await apiRequest(`/profil/${userId}/portfolio`, {
      method: "PUT",
      body: { portfolioLinks },
    });
    if (Number(userId) === getCurrentUserId()) {
      updateStoredUser(updated);
    }
    return updated;
  },

  async toggleAvailability(userId, openToCollaborate) {
    const updated = await apiRequest(`/profil/${userId}/availability`, {
      method: "PATCH",
      body: { openToCollaborate: Boolean(openToCollaborate) },
    });
    if (Number(userId) === getCurrentUserId()) {
      updateStoredUser(updated);
    }
    return updated;
  },
};

// ------------------------------------------------------------
// 8. MODUL 6: UNDANGAN FORMAL & INBOX (US-06 — /api/invitations & /api/inbox)
// ------------------------------------------------------------

export const invitationsApi = {
  async getFormOptions() {
    return apiRequest("/invitations/form-options", { method: "GET" });
  },

  async getInbox(userId = getCurrentUserId(), status) {
    const qs = buildQueryString({ status });
    return apiRequest(`/inbox/${userId}${qs}`, { method: "GET" });
  },

  async sendInvitation(payload) {
    return apiRequest("/invitations", {
      method: "POST",
      body: {
        ...payload,
        senderId: Number(payload.senderId ?? getCurrentUserId()),
        receiverId: Number(payload.receiverId),
        competitionId: Number(payload.competitionId),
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
    return apiRequest(`/invitations/${invitationId}`, {
      method: "DELETE",
    });
  },
};

// ------------------------------------------------------------
// 9. MODUL 7: RAPOR KOLABORASI / PEER REVIEW (US-07 — /api/reviews)
// ------------------------------------------------------------

export const reviewsApi = {
  async getByUser(userId = getCurrentUserId()) {
    return apiRequest(`/reviews/user/${userId}`, { method: "GET" });
  },

  async getTeammates(userId = getCurrentUserId()) {
    return apiRequest(`/reviews/teammates/${userId}`, { method: "GET" });
  },

  async createReview(payload) {
    return apiRequest("/reviews", {
      method: "POST",
      body: {
        ...payload,
        reviewerId: Number(payload.reviewerId ?? getCurrentUserId()),
        revieweeId: Number(payload.revieweeId),
        competitionId: payload.competitionId
          ? Number(payload.competitionId)
          : undefined,
        rating: Number(payload.rating),
      },
    });
  },
};

