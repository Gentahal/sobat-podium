// ============================================================
// SOBATPODIUM — AI TEAMMATE MATCHER (SERVER ONLY)
// US-05.1: Pengguna menulis kebutuhan tim dalam bahasa natural,
// AI (Groq) memilih 1–5 kandidat terbaik + alasan kecocokan,
// atau menjelaskan secara jujur bila belum ada kandidat yang sesuai.
// File ini HANYA boleh di-import dari Route Handler (app/api/...),
// karena membaca GROQ_API_KEY dari environment server.
// ============================================================

const GROQ_ENDPOINT = "https://api.groq.com/openai/v1/chat/completions";
const DEFAULT_MODEL = "llama-3.3-70b-versatile";

export const QUERY_MIN_LENGTH = 10;
export const QUERY_MAX_LENGTH = 500;
export const MIN_MATCHES = 3;
export const MAX_MATCHES = 5;
const MAX_ALTERNATIVES = 2;
const MATCH_SCORE_THRESHOLD = 50;

/** Batas kandidat yang dikirim ke LLM agar prompt tetap ringkas & fokus. */
const MAX_CANDIDATES_FOR_LLM = 40;
const BIO_MAX_CHARS = 280;
const GROQ_TIMEOUT_MS = 25_000;

export class MatcherError extends Error {
  constructor(message, status = 500, code = "MATCHER_ERROR") {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export function getGroqConfig() {
  return {
    apiKey: process.env.GROQ_API_KEY || "",
    model: process.env.GROQ_MODEL || DEFAULT_MODEL,
  };
}

// ------------------------------------------------------------
// 1. DETEKSI PERAN & PRA-SELEKSI KANDIDAT
// ------------------------------------------------------------

const ROLE_ALIASES = {
  Hipster: [
    "hipster",
    "ui/ux",
    "ui ux",
    "ui",
    "ux",
    "designer",
    "desainer",
    "desain",
    "figma",
    "wireframe",
    "prototype",
    "prototyping",
    "visual",
    "dkv",
    "grafis",
    "illustrator",
    "canva",
    "product design",
  ],
  Hacker: [
    "hacker",
    "developer",
    "dev",
    "engineer",
    "programmer",
    "coding",
    "backend",
    "frontend",
    "fullstack",
    "mobile",
    "android",
    "ios",
    "devops",
    "machine learning",
    "data science",
    "node.js",
    "nodejs",
    "react",
    "next.js",
    "python",
    "laravel",
    "golang",
  ],
  Hustler: [
    "hustler",
    "bisnis",
    "business",
    "pitch",
    "pitching",
    "marketing",
    "finance",
    "keuangan",
    "strategist",
    "product manager",
    "bmc",
    "business plan",
    "copywriting",
  ],
};

const STOPWORDS = new Set(
  (
    "aku saya kami kita gua gue gw lu lo kamu butuh perlu cari mencari cariin pengen mau ingin " +
    "yang yg dan atau buat untuk agar supaya biar di ke dari dengan ada punya bisa jago paham " +
    "anak orang teman rekan tim anggota lomba kompetisi deh dong nih ya sih lah " +
    "the a an for and or with need looking who is are i we"
  ).split(" ")
);

function tokenize(text = "") {
  return String(text)
    .toLowerCase()
    .replace(/[^a-z0-9.+#/\s-]/g, " ")
    .split(/\s+/)
    .map((t) => t.replace(/^[.-]+|[.-]+$/g, ""))
    .filter((t) => t.length >= 2 && !STOPWORDS.has(t));
}

/** Deteksi peran utama (Hipster / Hacker / Hustler) yang diminta di query. */
export function detectRequestedRoles(query = "") {
  const lower = String(query).toLowerCase();
  const detected = [];
  for (const [roleName, aliases] of Object.entries(ROLE_ALIASES)) {
    const matched = aliases.some((alias) => {
      const escaped = alias.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      return new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, "i").test(lower);
    });
    if (matched) detected.push(roleName);
  }
  return detected;
}

/** Cek apakah kandidat sesuai dengan salah satu peran yang diminta. */
export function matchesRequestedRole(candidate, requestedRoles) {
  if (!requestedRoles || requestedRoles.length === 0) return false;
  const roleTitle = (candidate.roleTitle || "").toLowerCase();
  const skills = (candidate.skills || []).map((s) => s.toLowerCase());
  const bio = (candidate.bio || "").toLowerCase();

  return requestedRoles.some((roleName) => {
    if (roleTitle.includes(roleName.toLowerCase())) return true;
    const aliases = ROLE_ALIASES[roleName] || [];
    return aliases.some(
      (a) =>
        skills.some((s) => s.includes(a)) ||
        roleTitle.includes(a) ||
        (a.length >= 4 && bio.includes(a))
    );
  });
}

function candidateText(c) {
  return [
    c.name,
    c.faculty,
    c.major,
    c.roleTitle,
    (c.skills || []).join(" "),
    c.bio,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

function lexicalScore(candidate, tokens, requestedRoles) {
  const skills = (candidate.skills || []).map((s) => s.toLowerCase());
  const role = (candidate.roleTitle || "").toLowerCase();
  const text = candidateText(candidate);
  let score = 0;

  if (requestedRoles.length > 0) {
    const exactRoleTitle = requestedRoles.some((r) =>
      role.includes(r.toLowerCase())
    );
    if (exactRoleTitle) score += 30;
    else if (matchesRequestedRole(candidate, requestedRoles)) score += 15;
  }

  for (const token of tokens) {
    if (skills.some((s) => s === token || s.includes(token))) score += 5;
    else if (role.includes(token)) score += 4;
    else if (text.includes(token)) score += 1;
  }

  if (candidate.openToCollaborate) score += 2;
  score += Math.min(Number(candidate.reputationScore) || 0, 5) * 0.3;
  return score;
}

export function preselectCandidates(candidates, query) {
  const tokens = tokenize(query);
  const requestedRoles = detectRequestedRoles(query);

  // Jika user meminta peran tertentu (mis. Hipster) dan ada kandidat peran tsb,
  // fokuskan pool ke kandidat peran itu agar LLM tidak terdistraksi oleh keyword umum.
  let basePool = candidates;
  if (requestedRoles.length > 0) {
    const roleMatched = candidates.filter((c) =>
      matchesRequestedRole(c, requestedRoles)
    );
    if (roleMatched.length > 0) {
      basePool = roleMatched;
    }
  }

  return basePool
    .map((c) => ({ c, s: lexicalScore(c, tokens, requestedRoles) }))
    .sort((a, b) => b.s - a.s)
    .slice(0, MAX_CANDIDATES_FOR_LLM)
    .map(({ c }) => c);
}

// ------------------------------------------------------------
// 2. PROMPT
// ------------------------------------------------------------

/** Hanya kirim data publik yang relevan (tanpa email/NIM/avatar). */
function toPromptProfile(c) {
  const profile = {
    id: c.id,
    nama: c.name,
    fakultas: c.faculty || null,
    prodi: c.major || null,
    peran: c.roleTitle || null,
    skill: Array.isArray(c.skills) ? c.skills : [],
    bio: c.bio ? String(c.bio).slice(0, BIO_MAX_CHARS) : null,
    openToCollaborate: Boolean(c.openToCollaborate),
    reputasi: Number(c.reputationScore) || 0,
  };
  if (typeof c.reviewsCount === "number") profile.jumlahUlasan = c.reviewsCount;
  if (typeof c.completedCompetitionsCount === "number") {
    profile.lombaSelesai = c.completedCompetitionsCount;
  }
  return profile;
}

const SYSTEM_PROMPT = `Kamu adalah "Podium AI", asisten matchmaking tim lomba mahasiswa di platform SobatPodium.
Kamus peran SobatPodium:
- Hipster = UI/UX Designer, Product Design, Desain Visual/Grafis (Figma, Wireframe, Prototyping, Canva).
- Hacker = Developer / Engineer (Backend, Frontend, Fullstack, Mobile, AI/ML, Data).
- Hustler = Business & Pitch Strategist (Business Plan, Pitching, Marketing, Finance, PM).

Tugasmu: dari DAFTAR KANDIDAT (JSON), pilih 1-${MAX_MATCHES} kandidat yang BENAR-BENAR cocok dengan KEBUTUHAN pengguna dan jelaskan alasannya.

Aturan WAJIB:
1. HANYA pilih kandidat yang ada di daftar. Gunakan "id" persis seperti di data. Jangan mengarang kandidat atau skill.
2. JANGAN memaksakan kandidat yang tidak relevan masuk ke daftar cocok!
   - Jika hanya ada 1 atau 2 kandidat yang benar-benar cocok, kembalikan 1 atau 2 kandidat saja (tidak perlu dipaksakan jadi 3).
   - Jika TIDAK ADA SATU PUN kandidat yang memenuhi peran/skill inti yang diminta:
     * Set "hasExactMatch": false.
     * Isi "noMatchReason" dengan penjelasan jujur 1-2 kalimat dalam Bahasa Indonesia (sebutkan bahwa belum ada kandidat dengan peran/skill tersebut di direktori saat ini).
     * Di "matches", boleh berikan maksimal ${MAX_ALTERNATIVES} kandidat alternatif yang PALING mendekati secara domain (contoh: untuk kebutuhan UI/UX/Hipster, Frontend/React/Web lebih dekat dibanding Data Science/ML), dengan "isAlternative": true dan "matchScore" di bawah 50. Jika tidak ada yang mendekati sama sekali, biarkan "matches": [].
3. Jika ada kandidat yang benar-benar cocok (peran atau skill inti sesuai):
   - Set "hasExactMatch": true, "noMatchReason": "".
   - Masukkan HANYA kandidat yang relevan ("isAlternative": false, "matchScore" 50-100).
4. Alasan ("reason") harus berbasis FAKTA dari data kandidat, santai namun sopan, maksimal 2 kalimat, sebut nama depan kandidat.
5. "suggestedRole": peran singkat yang cocok untuk kandidat di tim (mis. "UI/UX Designer", "Frontend Developer").
6. "highlights": 1-3 skill/kata kunci kandidat yang paling relevan (ambil dari data kandidat).
7. "inviteNote": 1 kalimat sapaan sudut pandang orang kedua untuk ditempel di undangan formal.

Balas HANYA dengan JSON valid berformat:
{
  "hasExactMatch": true,
  "summary": "ringkasan 1 kalimat kebutuhan yang ditangkap",
  "noMatchReason": "",
  "matches": [
    { "id": 1, "matchScore": 92, "isAlternative": false, "reason": "...", "suggestedRole": "...", "highlights": ["Figma", "UI/UX"], "inviteNote": "..." }
  ]
}`;

function buildUserPrompt(query, candidates, requestedRoles, roleMatchCount) {
  const notes = [];
  if (requestedRoles.length > 0) {
    notes.push(`PERAN YANG TERDETEKSI DIMINTA: ${requestedRoles.join(", ")}`);
    if (roleMatchCount === 0) {
      notes.push(
        `CATATAN PENTING: Tidak ada satu pun kandidat di direktori saat ini yang memiliki peran/skill ${requestedRoles.join("/")}. Wajib set hasExactMatch=false, jelaskan jujur di noMatchReason, dan hanya berikan maksimal ${MAX_ALTERNATIVES} alternatif domain terdekat dengan isAlternative=true & matchScore < 50.`
      );
    }
  }
  const extra = notes.length > 0 ? `\n${notes.join("\n")}` : "";
  return `KEBUTUHAN PENGGUNA:
"""${query}"""${extra}

DAFTAR KANDIDAT (${candidates.length} orang):
${JSON.stringify(candidates.map(toPromptProfile))}`;
}

// ------------------------------------------------------------
// 3. PANGGILAN GROQ
// ------------------------------------------------------------

async function callGroq({ apiKey, model, messages }) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), GROQ_TIMEOUT_MS);

  let response;
  try {
    response = await fetch(GROQ_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages,
        temperature: 0.1,
        max_tokens: 1400,
        response_format: { type: "json_object" },
      }),
      signal: controller.signal,
      cache: "no-store",
    });
  } catch (err) {
    if (err?.name === "AbortError") {
      throw new MatcherError(
        "AI terlalu lama merespons. Coba lagi sebentar lagi.",
        504,
        "AI_TIMEOUT"
      );
    }
    throw new MatcherError(
      "Tidak dapat terhubung ke layanan AI.",
      502,
      "AI_UNREACHABLE"
    );
  } finally {
    clearTimeout(timer);
  }

  if (!response.ok) {
    if (response.status === 401 || response.status === 403) {
      throw new MatcherError(
        "API key Groq tidak valid. Periksa GROQ_API_KEY di file .env.",
        503,
        "AI_BAD_KEY"
      );
    }
    if (response.status === 429) {
      throw new MatcherError(
        "Kuota AI sedang penuh. Tunggu beberapa detik lalu coba lagi.",
        429,
        "AI_RATE_LIMITED"
      );
    }
    throw new MatcherError(
      "Layanan AI sedang bermasalah. Coba lagi nanti.",
      502,
      "AI_UPSTREAM_ERROR"
    );
  }

  const data = await response.json();
  const content = data?.choices?.[0]?.message?.content;
  if (!content) {
    throw new MatcherError("AI tidak mengembalikan jawaban.", 502, "AI_EMPTY");
  }
  return content;
}

// ------------------------------------------------------------
// 4. VALIDASI OUTPUT (anti-halusinasi)
// ------------------------------------------------------------

function parseJson(content) {
  try {
    return JSON.parse(content);
  } catch {
    const match = String(content).match(/\{[\s\S]*\}/);
    if (match) {
      try {
        return JSON.parse(match[0]);
      } catch {
        /* jatuh ke error di bawah */
      }
    }
    throw new MatcherError(
      "Format jawaban AI tidak valid. Coba lagi.",
      502,
      "AI_BAD_FORMAT"
    );
  }
}

function clampScore(value) {
  const n = Math.round(Number(value));
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(100, n));
}

/**
 * Hanya terima id yang benar-benar ada di daftar kandidat, buang duplikat,
 * pisahkan kandidat yang benar-benar cocok vs alternatif terdekat.
 */
export function sanitizeMatches(raw, candidates, { forceNoExactMatch = false } = {}) {
  const byId = new Map(candidates.map((c) => [String(c.id), c]));
  const seen = new Set();
  const all = [];

  for (const item of Array.isArray(raw?.matches) ? raw.matches : []) {
    const key = String(item?.id ?? "");
    const candidate = byId.get(key);
    if (!candidate || seen.has(key)) continue;
    seen.add(key);

    const highlights = (Array.isArray(item.highlights) ? item.highlights : [])
      .map((h) => String(h).trim())
      .filter(Boolean)
      .slice(0, 3);

    const rawScore = clampScore(item.matchScore);
    const isAlt =
      forceNoExactMatch ||
      Boolean(item.isAlternative) ||
      rawScore < MATCH_SCORE_THRESHOLD;

    all.push({
      candidate,
      matchScore: isAlt ? Math.min(rawScore, MATCH_SCORE_THRESHOLD - 1) : rawScore,
      isAlternative: isAlt,
      reason:
        String(item.reason || "").trim().slice(0, 400) ||
        "Profilnya mendekati kebutuhan timmu.",
      suggestedRole: String(item.suggestedRole || candidate.roleTitle || "")
        .trim()
        .slice(0, 60),
      highlights,
      inviteNote: String(item.inviteNote || "").trim().slice(0, 240),
      matchedSkills: (candidate.skills || []).filter((s) =>
        highlights.some((h) => h.toLowerCase() === s.toLowerCase())
      ),
    });
  }

  all.sort((a, b) => b.matchScore - a.matchScore);

  const matches = all.filter((m) => !m.isAlternative).slice(0, MAX_MATCHES);
  const alternatives =
    matches.length === 0
      ? all.filter((m) => m.isAlternative).slice(0, MAX_ALTERNATIVES)
      : [];

  return { matches, alternatives };
}

// ------------------------------------------------------------
// 5. ENTRY POINT
// ------------------------------------------------------------

export async function matchTeammates({ query, candidates, usedOpenFallback = false }) {
  const { apiKey, model } = getGroqConfig();
  if (!apiKey) {
    throw new MatcherError(
      "Fitur AI belum dikonfigurasi. Tambahkan GROQ_API_KEY di file .env.local lalu restart server.",
      503,
      "AI_NOT_CONFIGURED"
    );
  }

  const requestedRoles = detectRequestedRoles(query);
  const roleMatchCount =
    requestedRoles.length > 0
      ? candidates.filter((c) => matchesRequestedRole(c, requestedRoles)).length
      : candidates.length;
  const forceNoExactMatch = requestedRoles.length > 0 && roleMatchCount === 0;

  const pool = preselectCandidates(candidates, query);
  const content = await callGroq({
    apiKey,
    model,
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      {
        role: "user",
        content: buildUserPrompt(query, pool, requestedRoles, roleMatchCount),
      },
    ],
  });

  const parsed = parseJson(content);
  const { matches, alternatives } = sanitizeMatches(parsed, pool, {
    forceNoExactMatch,
  });

  const hasExactMatch = !forceNoExactMatch && matches.length > 0;
  const defaultNoMatchReason =
    requestedRoles.length > 0
      ? `Dari ${candidates.length} mahasiswa lain di direktori saat ini, belum ada kandidat dengan peran ${requestedRoles.join(" / ")} yang sesuai.`
      : `Dari ${candidates.length} mahasiswa di direktori saat ini, belum ada kandidat yang benar-benar sesuai dengan kriteria tersebut.`;

  return {
    hasExactMatch,
    summary: String(parsed?.summary || "").trim().slice(0, 300),
    noMatchReason: hasExactMatch
      ? ""
      : String(parsed?.noMatchReason || "").trim().slice(0, 300) ||
        defaultNoMatchReason,
    matches,
    alternatives,
    model,
    poolSize: pool.length,
    totalCandidates: candidates.length,
    requestedRoles,
    usedOpenFallback,
  };
}
