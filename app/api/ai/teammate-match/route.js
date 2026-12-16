// POST /api/ai/teammate-match
// AI Teammate Matcher (US-05.1). Route Handler ini diprioritaskan Next.js
// di atas rewrite /api/:path* → backend, sehingga GROQ_API_KEY tetap di server.
//
// Body : { query: string, openOnly?: boolean }
// Auth : Authorization: Bearer <accessToken> (diteruskan ke backend /matchmaking)
// 200  : { summary, matches, model, poolSize, totalCandidates, requestedRoles, usedOpenFallback }

import {
  MIN_MATCHES,
  MatcherError,
  QUERY_MAX_LENGTH,
  QUERY_MIN_LENGTH,
  detectRequestedRoles,
  matchTeammates,
  matchesRequestedRole,
} from "@/lib/server/teammateMatcher";
import { resolveBackendUrl } from "@/lib/backend-url.mjs";

const BACKEND_URL = resolveBackendUrl();
const PAGE_LIMIT = 100;
const MAX_PAGES = 10; // baca hingga 1000 kandidat tanpa terpotong bila backend membatasi limit per halaman

// Rate limit sederhana per token (in-memory, cukup untuk skala tugas kuliah)
const RATE_WINDOW_MS = 60_000;
const RATE_MAX_REQUESTS = 8;
const rateBuckets = new Map();

function isRateLimited(key) {
  const now = Date.now();
  const bucket = (rateBuckets.get(key) || []).filter(
    (t) => now - t < RATE_WINDOW_MS
  );
  if (bucket.length >= RATE_MAX_REQUESTS) {
    rateBuckets.set(key, bucket);
    return true;
  }
  bucket.push(now);
  rateBuckets.set(key, bucket);
  if (rateBuckets.size > 1000) rateBuckets.clear();
  return false;
}

function jsonError(message, status, code) {
  return Response.json({ message, code }, { status });
}

async function fetchCandidatesPage(authorization, { page, openOnly, role }) {
  const qs = new URLSearchParams({
    page: String(page),
    limit: String(PAGE_LIMIT),
  });
  if (openOnly) qs.set("openOnly", "true");
  if (role) qs.set("role", role);

  let response;
  try {
    response = await fetch(`${BACKEND_URL}/api/matchmaking?${qs}`, {
      headers: { Authorization: authorization },
      cache: "no-store",
    });
  } catch {
    throw new MatcherError(
      "Tidak dapat terhubung ke server API. Pastikan backend berjalan di port 3001.",
      502,
      "BACKEND_UNREACHABLE"
    );
  }

  if (response.status === 401) {
    throw new MatcherError(
      "Sesi login berakhir. Silakan login ulang.",
      401,
      "UNAUTHORIZED"
    );
  }
  if (!response.ok) {
    throw new MatcherError(
      "Gagal memuat data mahasiswa dari server.",
      502,
      "BACKEND_ERROR"
    );
  }

  const payload = await response.json();
  const data = Array.isArray(payload) ? payload : payload?.data || [];
  const totalPages = Array.isArray(payload) ? 1 : payload?.meta?.totalPages || 1;
  return { data, totalPages };
}

async function fetchAllCandidates(authorization, { openOnly, role } = {}) {
  const all = [];
  for (let page = 1; page <= MAX_PAGES; page += 1) {
    const { data, totalPages } = await fetchCandidatesPage(authorization, {
      page,
      openOnly,
      role,
    });
    all.push(...data);
    // Jangan berhenti hanya karena data.length < PAGE_LIMIT, karena backend
    // bisa saja men-cap limit per halaman (mis. 20/50).
    if (page >= totalPages || data.length === 0) break;
  }
  return all;
}

function mergeUniqueCandidates(...lists) {
  const map = new Map();
  for (const list of lists) {
    for (const item of list) {
      if (item?.id != null && !map.has(String(item.id))) {
        map.set(String(item.id), item);
      }
    }
  }
  return Array.from(map.values());
}

function countRoleMatches(candidates, requestedRoles) {
  if (requestedRoles.length === 0) return candidates.length;
  return candidates.filter((c) => matchesRequestedRole(c, requestedRoles)).length;
}

export async function POST(request) {
  const authorization = request.headers.get("authorization") || "";
  if (!/^Bearer\s+\S+/i.test(authorization)) {
    return jsonError("Silakan login untuk memakai AI Matcher.", 401, "UNAUTHORIZED");
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonError("Body request harus JSON.", 400, "BAD_REQUEST");
  }

  const query = typeof body?.query === "string" ? body.query.trim() : "";
  if (query.length < QUERY_MIN_LENGTH) {
    return jsonError(
      `Ceritakan kebutuhan timmu minimal ${QUERY_MIN_LENGTH} karakter.`,
      400,
      "QUERY_TOO_SHORT"
    );
  }
  if (query.length > QUERY_MAX_LENGTH) {
    return jsonError(
      `Kebutuhan maksimal ${QUERY_MAX_LENGTH} karakter.`,
      400,
      "QUERY_TOO_LONG"
    );
  }

  if (isRateLimited(authorization)) {
    return jsonError(
      "Terlalu banyak permintaan. Tunggu 1 menit lalu coba lagi.",
      429,
      "RATE_LIMITED"
    );
  }

  const openOnly = Boolean(body?.openOnly);
  const requestedRoles = detectRequestedRoles(query);

  try {
    // 1. Ambil kandidat utama + query khusus peran yang terdeteksi agar tidak terlewat
    const rolePromises = requestedRoles.map((role) =>
      fetchAllCandidates(authorization, { openOnly, role }).catch(() => [])
    );
    const [generalList, ...roleLists] = await Promise.all([
      fetchAllCandidates(authorization, { openOnly }),
      ...rolePromises,
    ]);
    let candidates = mergeUniqueCandidates(...roleLists, generalList);
    let usedOpenFallback = false;

    // 2. Jika openOnly=true tetapi kandidat yang sesuai peran/kebutuhan masih kurang,
    // perluas ke seluruh direktori agar peran yang diminta tetap ditemukan.
    if (openOnly && countRoleMatches(candidates, requestedRoles) < MIN_MATCHES) {
      const fallbackRolePromises = requestedRoles.map((role) =>
        fetchAllCandidates(authorization, { openOnly: false, role }).catch(() => [])
      );
      const [allGeneral, ...allRoleLists] = await Promise.all([
        fetchAllCandidates(authorization, { openOnly: false }),
        ...fallbackRolePromises,
      ]);
      const expanded = mergeUniqueCandidates(candidates, ...allRoleLists, allGeneral);
      if (expanded.length > candidates.length) {
        candidates = expanded;
        usedOpenFallback = true;
      }
    }

    if (candidates.length === 0) {
      return jsonError(
        openOnly
          ? "Belum ada mahasiswa yang Open to Collaborate saat ini."
          : "Belum ada mahasiswa lain yang terdaftar.",
        404,
        "NO_CANDIDATES"
      );
    }

    const result = await matchTeammates({
      query,
      candidates,
      usedOpenFallback,
    });
    return Response.json(result);
  } catch (err) {
    if (err instanceof MatcherError) {
      return jsonError(err.message, err.status, err.code);
    }
    console.error("[ai/teammate-match]", err);
    return jsonError("Terjadi kesalahan saat memproses AI Matcher.", 500, "INTERNAL_ERROR");
  }
}
