// ============================================================
// QA END-TO-END REST API — SobatPodium
// Menjalankan seluruh flow (sukses & edge case) terhadap backend lokal.
//
// Jalankan:  node docs/qa/api-qa.mjs
// Opsional:  API_URL=http://localhost:3001/api node docs/qa/api-qa.mjs
//
// Catatan: script membuat 2 akun QA baru + lomba QA (via akun organizer demo)
// dan mengirim undangan antar akun QA. Data demo seed lain tidak diubah,
// kecuali bila RUN_REVIEW=1 (mengirim 1 Rapor Kolaborasi dari akun Dimas).
// Reset penuh data demo: `npm run db:seed` di repo backend.
// ============================================================

const API = process.env.API_URL || "http://localhost:3001/api";
const PASSWORD = "password123";
const stamp = Date.now();
const results = [];

async function call(method, path, { token, body } = {}) {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }
  return { status: res.status, data };
}

function check(id, flow, name, condition, detail = "") {
  results.push({ id, flow, name, pass: Boolean(condition), detail });
  const mark = condition ? "PASS" : "FAIL";
  console.log(`${mark}  ${id.padEnd(7)} ${name}${detail ? `  — ${detail}` : ""}`);
}

const inFuture = (days) =>
  new Date(Date.now() + days * 86400000).toISOString();

async function login(email, password = PASSWORD) {
  return call("POST", "/auth/login", { body: { email, password } });
}

async function main() {
  console.log(`QA SobatPodium API → ${API}\n`);

  // ---------------- F1. AUTENTIKASI ----------------
  const emailA = `qa.ketua.${stamp}@student.ac.id`;
  const emailB = `qa.anggota.${stamp}@student.ac.id`;

  let r = await call("POST", "/auth/signup", {
    body: { name: "Q", email: "bukan-email", password: "123", faculty: "" },
  });
  check("F1-01", "Auth", "Signup data tidak valid → 400 + errors per field", r.status === 400 && Array.isArray(r.data?.errors) && r.data.errors.some((e) => e.field === "email"), `status ${r.status}, field: ${(r.data?.errors || []).map((e) => e.field).join(",")}`);

  r = await call("POST", "/auth/signup", {
    body: {
      name: "QA Ketua Tim",
      email: emailA,
      password: PASSWORD,
      faculty: "Fakultas Informatika (FIF)",
      major: "S1 Informatika",
      roleTitle: "Hacker / Frontend Developer",
      skills: ["React", "Tailwind CSS", "React"],
    },
  });
  const userA = r.data?.user;
  check("F1-02", "Auth", "Signup akun baru → 201 + accessToken & refreshToken", r.status === 201 && r.data?.accessToken && r.data?.refreshToken, `status ${r.status}`);
  check("F1-03", "Auth", "Skill duplikat dibersihkan saat signup", userA?.skills?.length === 2, JSON.stringify(userA?.skills));
  check("F1-04", "Auth", "Respons signup tidak membocorkan password", r.data && !JSON.stringify(r.data).includes("password123") && !("passwordHash" in (userA || {})));

  r = await call("POST", "/auth/signup", {
    body: { name: "Dup", email: emailA.toUpperCase(), password: PASSWORD, faculty: "FIF" },
  });
  check("F1-05", "Auth", "Signup email sudah terdaftar (beda huruf besar) → 409", r.status === 409, `status ${r.status}`);

  r = await call("POST", "/auth/signup", {
    body: {
      name: "QA Anggota Tim",
      email: emailB,
      password: PASSWORD,
      faculty: "Fakultas Industri Kreatif (FIK)",
      major: "DKV",
      roleTitle: "Hipster / UI/UX Designer",
      skills: ["Figma", "UI/UX Design"],
    },
  });
  const userB = r.data?.user;
  let tokenB = r.data?.accessToken;

  r = await login(emailA, "salah-password");
  check("F1-06", "Auth", "Login password salah → 401", r.status === 401, `status ${r.status}`);

  r = await login(emailA);
  let tokenA = r.data?.accessToken;
  const refreshA1 = r.data?.refreshToken;
  check("F1-07", "Auth", "Login benar → 200 + token", r.status === 200 && tokenA, `status ${r.status}`);

  r = await call("GET", "/auth/me", { token: tokenA });
  check("F1-08", "Auth", "GET /auth/me mengembalikan user dari token", r.status === 200 && r.data?.email === emailA);

  r = await call("GET", "/auth/me");
  check("F1-09", "Auth", "Endpoint login tanpa token → 401", r.status === 401, `status ${r.status}`);

  r = await call("GET", "/auth/me", { token: "token.palsu.xyz" });
  check("F1-10", "Auth", "Token palsu → 401", r.status === 401, `status ${r.status}`);

  r = await call("POST", "/auth/refresh", { body: { refreshToken: refreshA1 } });
  const refreshA2 = r.data?.refreshToken;
  check("F1-11", "Auth", "Refresh token → token baru (rotasi)", r.status === 200 && refreshA2 && refreshA2 !== refreshA1, `status ${r.status}`);
  if (r.data?.accessToken) tokenA = r.data.accessToken;

  r = await call("POST", "/auth/refresh", { body: { refreshToken: refreshA1 } });
  check("F1-12", "Auth", "Refresh token lama dipakai ulang → 401 (deteksi pencurian)", r.status === 401, `status ${r.status}`);

  r = await call("POST", "/auth/refresh", { body: { refreshToken: refreshA2 } });
  check("F1-13", "Auth", "Setelah reuse, seluruh sesi turunan ikut dicabut → 401", r.status === 401, `status ${r.status}`);

  // login ulang untuk sesi bersih
  r = await login(emailA);
  tokenA = r.data?.accessToken;
  const refreshA3 = r.data?.refreshToken;

  // ---------------- F2. DASHBOARD ----------------
  r = await call("GET", "/dashboard", { token: tokenA });
  check("F2-01", "Dashboard", "Dashboard user baru → 200", r.status === 200 && r.data?.metrics);
  check("F2-02", "Dashboard", "FR-2: user baru mendapat emptyState.isEmpty = true + CTA", r.data?.emptyState?.isEmpty === true && Boolean(r.data?.emptyState?.ctaText), JSON.stringify(r.data?.emptyState));

  r = await call("GET", "/dashboard");
  check("F2-03", "Dashboard", "Dashboard tanpa login → 401", r.status === 401);

  // ---------------- F3. LOMBA (AGGREGATOR) ----------------
  r = await call("GET", "/lomba");
  const feed = r.data?.data || [];
  check("F3-01", "Lomba", "GET /lomba publik → { data, meta }", r.status === 200 && Array.isArray(feed) && r.data?.meta);
  const sorted = feed.every((c, i) => i === 0 || new Date(feed[i - 1].deadline) <= new Date(c.deadline));
  check("F3-02", "Lomba", "Feed diurutkan dari deadline terdekat", sorted);
  check("F3-03", "Lomba", "Lomba kedaluwarsa disembunyikan secara default", feed.every((c) => !c.isExpired));
  const colorOk = feed.every((c) => (c.isUrgent ? c.urgencyColor === "red" : c.urgencyColor === "goldenrod"));
  check("F3-04", "Lomba", "FR-3: urgencyColor merah bila < 3 hari, goldenrod bila normal", colorOk, feed.map((c) => `${c.id}:${c.daysRemaining}d/${c.urgencyColor}`).join(" "));

  r = await call("GET", "/lomba?includeExpired=true&limit=100");
  const all = r.data?.data || [];
  check("F3-05", "Lomba", "includeExpired=true menampilkan lomba lewat deadline (gray)", all.some((c) => c.isExpired && c.urgencyColor === "gray"));

  r = await call("GET", "/lomba/categories");
  check("F3-06", "Lomba", "GET /lomba/categories berisi chip 'Semua'", r.status === 200 && r.data?.categories?.[0]?.name === "Semua");
  const someCategory = r.data?.categories?.[1]?.name;

  if (someCategory) {
    r = await call("GET", `/lomba?category=${encodeURIComponent(someCategory)}`);
    check("F3-07", "Lomba", `Filter kategori "${someCategory}"`, r.status === 200 && r.data.data.every((c) => c.category === someCategory));
  }

  r = await call("GET", "/lomba?urgentOnly=true");
  check("F3-08", "Lomba", "Filter urgentOnly hanya lomba < 3 hari", r.status === 200 && r.data.data.every((c) => c.isUrgent));

  r = await call("GET", "/lomba?limit=1&page=1");
  check("F3-09", "Lomba", "Pagination limit=1", r.status === 200 && r.data.data.length <= 1 && r.data.meta.limit === 1);

  r = await call("GET", "/lomba?search=zzzz-tidak-ada");
  check("F3-10", "Lomba", "Pencarian tanpa hasil → data kosong", r.status === 200 && r.data.data.length === 0);

  const activeComp = feed[0];
  r = await call("GET", `/lomba/${activeComp?.id}`);
  check("F3-11", "Lomba", "Detail lomba publik", r.status === 200 && r.data?.id === activeComp?.id);

  r = await call("GET", "/lomba/999999");
  check("F3-12", "Lomba", "Detail lomba tidak ada → 404", r.status === 404);

  r = await call("GET", `/lomba/${activeComp?.id}/recommendations`, { token: tokenA });
  check("F3-13", "Lomba", "Rekomendasi rekan tim (login) tidak memuat diri sendiri", r.status === 200 && Array.isArray(r.data?.recommendations) && !r.data.recommendations.some((u) => u.id === userA?.id));

  r = await call("GET", `/lomba/${activeComp?.id}/recommendations`);
  check("F3-14", "Lomba", "Rekomendasi tanpa login → 401", r.status === 401);

  // ---------------- F4. BOOKMARK ----------------
  r = await call("POST", `/lomba/${activeComp?.id}/save`, { token: tokenA });
  check("F4-01", "Bookmark", "Simpan lomba", r.status === 201 || r.status === 200, `status ${r.status}`);
  r = await call("POST", `/lomba/${activeComp?.id}/save`, { token: tokenA });
  check("F4-02", "Bookmark", "Simpan dua kali tetap sukses (idempoten)", r.status === 201 || r.status === 200, `status ${r.status}`);
  r = await call("GET", `/lomba/${activeComp?.id}`, { token: tokenA });
  check("F4-03", "Bookmark", "Detail lomba dengan token → isSaved = true", r.data?.isSaved === true);
  r = await call("GET", "/lomba/saved", { token: tokenA });
  check("F4-04", "Bookmark", "GET /lomba/saved berisi lomba tadi", Array.isArray(r.data) && r.data.some((c) => c.id === activeComp?.id));
  r = await call("GET", "/dashboard", { token: tokenA });
  check("F4-05", "Bookmark", "Dashboard: savedCompetitionsCount bertambah & emptyState hilang", r.data?.metrics?.savedCompetitionsCount === 1 && r.data?.emptyState?.isEmpty === false);
  r = await call("DELETE", `/lomba/${activeComp?.id}/save`, { token: tokenA });
  check("F4-06", "Bookmark", "Hapus dari tersimpan", r.status === 200 && r.data?.isSaved === false, `status ${r.status}`);

  // ---------------- F5. KELOLA LOMBA (ORGANIZER) ----------------
  const newComp = {
    title: `[QA] Lomba Uji ${stamp}`,
    organizer: "QA SobatPodium",
    category: "QA Testing",
    level: "Nasional",
    description: "Lomba khusus pengujian QA end-to-end SobatPodium.",
    requirements: ["Mahasiswa aktif"],
    requiredSkills: ["React", "Figma"],
    prizePool: "Rp 1.000.000",
    registrationUrl: "https://example.com/qa",
    deadline: inFuture(10),
    teamSizeMin: 2,
    teamSizeMax: 2,
  };

  r = await call("POST", "/lomba", { token: tokenA, body: newComp });
  check("F5-01", "Organizer", "Mahasiswa membuat lomba → 403", r.status === 403, `status ${r.status}`);

  r = await login("sarah@student.ac.id");
  const tokenOrg = r.data?.accessToken;
  check("F5-02", "Organizer", "Login akun organizer demo (sarah)", r.status === 200 && r.data?.user?.role === "organizer");

  r = await call("POST", "/lomba", { token: tokenOrg, body: { ...newComp, deadline: inFuture(-1) } });
  check("F5-03", "Organizer", "Deadline di masa lalu → 400", r.status === 400, `status ${r.status}`);
  r = await call("POST", "/lomba", { token: tokenOrg, body: { ...newComp, teamSizeMin: 4, teamSizeMax: 2 } });
  check("F5-04", "Organizer", "teamSizeMin > teamSizeMax → 400", r.status === 400, `status ${r.status}`);
  r = await call("POST", "/lomba", { token: tokenOrg, body: { ...newComp, registrationUrl: "ftp://x" } });
  check("F5-05", "Organizer", "URL bukan http/https → 400", r.status === 400, `status ${r.status}`);

  r = await call("POST", "/lomba", { token: tokenOrg, body: newComp });
  const qaComp = r.data;
  check("F5-06", "Organizer", "Organizer menambah lomba → 201", r.status === 201 && qaComp?.id, `status ${r.status}, id ${qaComp?.id}`);

  r = await call("PATCH", `/lomba/${qaComp?.id}`, { token: tokenOrg, body: { prizePool: "Rp 2.000.000" } });
  check("F5-07", "Organizer", "Organizer mengubah lomba → 200", r.status === 200 && r.data?.prizePool === "Rp 2.000.000", `status ${r.status}`);

  r = await call("PATCH", `/lomba/${qaComp?.id}`, { token: tokenA, body: { prizePool: "x" } });
  check("F5-08", "Organizer", "Mahasiswa mengubah lomba → 403", r.status === 403, `status ${r.status}`);

  r = await call("POST", "/lomba", { token: tokenOrg, body: { ...newComp, title: `[QA] Lomba Hapus ${stamp}` } });
  const tempId = r.data?.id;
  r = await call("DELETE", `/lomba/${tempId}`, { token: tokenOrg });
  check("F5-09", "Organizer", "Hapus lomba tanpa tim → 200", r.status === 200, `status ${r.status}`);

  // ---------------- F6. MATCHMAKING ----------------
  r = await call("GET", "/matchmaking", { token: tokenA });
  const people = r.data?.data || [];
  check("F6-01", "Matchmaking", "GET /matchmaking → { data, meta }", r.status === 200 && Array.isArray(people));
  check("F6-02", "Matchmaking", "User login tidak tampil di hasil", !people.some((u) => u.id === userA?.id));
  check("F6-03", "Matchmaking", "Privasi: email & NIM tidak disertakan", people.every((u) => !("email" in u) && !("nim" in u)));
  const openFirst = people.findIndex((u) => !u.openToCollaborate);
  check("F6-04", "Matchmaking", "Open to Collaborate diurutkan lebih dulu", openFirst === -1 || people.slice(openFirst).every((u) => !u.openToCollaborate));

  r = await call("GET", "/matchmaking?skill=Figma", { token: tokenA });
  check("F6-05", "Matchmaking", "Filter skill=Figma", r.status === 200 && r.data.data.every((u) => u.skills.includes("Figma")) && r.data.data.some((u) => u.id === userB?.id));
  r = await call("GET", "/matchmaking?role=Hipster", { token: tokenA });
  check("F6-06", "Matchmaking", "Filter role=Hipster", r.status === 200 && r.data.data.every((u) => /hipster/i.test(u.roleTitle || "")));
  r = await call("GET", "/matchmaking?faculty=FIK", { token: tokenA });
  check("F6-07", "Matchmaking", "Filter fakultas (cocok sebagian) FIK", r.status === 200 && r.data.data.every((u) => /FIK/i.test(u.faculty)));
  r = await call("GET", "/matchmaking?search=QA%20Anggota", { token: tokenA });
  check("F6-08", "Matchmaking", "Pencarian nama", r.status === 200 && r.data.data.some((u) => u.id === userB?.id));
  r = await call("GET", "/matchmaking/filters", { token: tokenA });
  check("F6-09", "Matchmaking", "Opsi dropdown filter (fakultas, skill, roleGroups)", r.status === 200 && r.data?.faculties?.length > 0 && r.data?.roleGroups?.length === 3);
  r = await call("GET", "/matchmaking");
  check("F6-10", "Matchmaking", "Matchmaking tanpa login → 401", r.status === 401);

  // ---------------- F7. PROFIL ----------------
  r = await call("GET", `/profil/${userB?.id}`);
  check("F7-01", "Profil", "Profil publik tanpa login (tanpa email/NIM)", r.status === 200 && r.data?.isSelf === false && !("email" in r.data));
  r = await call("GET", "/profil/me", { token: tokenA });
  check("F7-02", "Profil", "Profil saya memuat email (isSelf)", r.status === 200 && r.data?.isSelf === true && r.data?.email === emailA);
  r = await call("GET", "/profil/999999");
  check("F7-03", "Profil", "Profil tidak ada → 404", r.status === 404);
  r = await call("PATCH", "/profil/me", { token: tokenA, body: { bio: "Bio QA diperbarui", nim: "1301QA" } });
  check("F7-04", "Profil", "Ubah profil (bio, NIM)", r.status === 200 && r.data?.bio === "Bio QA diperbarui", `status ${r.status}`);
  r = await call("PATCH", "/profil/me", { token: tokenA, body: { bio: "x".repeat(501) } });
  check("F7-05", "Profil", "Bio > 500 karakter → 400", r.status === 400, `status ${r.status}`);
  r = await call("PUT", "/profil/me/skills", { token: tokenA, body: { skills: [] } });
  check("F7-06", "Profil", "Skill kosong → 400 (min 1)", r.status === 400, `status ${r.status}`);
  r = await call("PUT", "/profil/me/skills", { token: tokenA, body: { skills: ["React", "Next.js", "Pitching"] } });
  check("F7-07", "Profil", "Ubah skill tags", r.status === 200 && r.data?.skills?.length === 3, `status ${r.status}`);
  r = await call("PUT", "/profil/me/portfolio", { token: tokenA, body: { portfolioLinks: { github: "https://gitlab.com/qa" } } });
  check("F7-08", "Profil", "NFR Visual Validation: github bukan github.com → 400", r.status === 400 && (r.data?.errors || []).some((e) => e.field?.includes("github")), `status ${r.status}`);
  r = await call("PUT", "/profil/me/portfolio", { token: tokenA, body: { portfolioLinks: { github: "https://github.com/qa", linkedin: "https://linkedin.com/in/qa" } } });
  check("F7-09", "Profil", "Simpan tautan portofolio valid", r.status === 200 && r.data?.portfolioLinks?.github === "https://github.com/qa", `status ${r.status}`);
  r = await call("PATCH", "/profil/me/availability", { token: tokenA, body: { openToCollaborate: false } });
  check("F7-10", "Profil", "Toggle Open to Collaborate → false", r.status === 200 && r.data?.openToCollaborate === false);
  r = await call("PATCH", "/profil/me/availability", { token: tokenA, body: { openToCollaborate: true } });
  check("F7-11", "Profil", "Toggle Open to Collaborate → true", r.status === 200 && r.data?.openToCollaborate === true);

  // ---------------- F8. UNDANGAN & INBOX ----------------
  r = await call("GET", "/invitations/form-options", { token: tokenA });
  check("F8-01", "Undangan", "Opsi modal Undang: lomba aktif + template", r.status === 200 && r.data?.competitions?.some((c) => c.id === qaComp?.id) && r.data?.messageTemplates?.length > 0);

  const invite = (token, receiverId, extra = {}) =>
    call("POST", "/invitations", {
      token,
      body: {
        receiverId,
        competitionId: qaComp?.id,
        role: "Hipster / UI/UX Designer",
        message: "Halo! Yuk gabung tim QA untuk lomba uji ini.",
        ...extra,
      },
    });

  r = await invite(tokenA, userA?.id);
  check("F8-02", "Undangan", "Mengundang diri sendiri → 400", r.status === 400, `status ${r.status}`);
  r = await invite(tokenA, userB?.id, { message: "Hai" });
  check("F8-03", "Undangan", "Pesan < 5 karakter → 400", r.status === 400, `status ${r.status}`);
  r = await invite(tokenA, 999999);
  check("F8-04", "Undangan", "Penerima tidak ditemukan → 404", r.status === 404, `status ${r.status}`);

  r = await invite(tokenA, userB?.id);
  const inv1 = r.data;
  check("F8-05", "Undangan", "Kirim undangan formal → 201", r.status === 201, `status ${r.status}`);
  r = await invite(tokenA, userB?.id);
  check("F8-06", "Undangan", "Undangan pending ganda → 409", r.status === 409, `status ${r.status}`);

  const inv1Id = inv1?.id ?? inv1?.invitation?.id;
  r = await call("GET", "/inbox", { token: tokenB });
  check("F8-07", "Undangan", "Inbox penerima berisi undangan masuk + summary", r.status === 200 && r.data?.incoming?.some((i) => i.id === inv1Id) && r.data?.summary?.pendingIncomingCount >= 1);
  r = await call("GET", "/inbox?status=accepted", { token: tokenB });
  check("F8-08", "Undangan", "Filter inbox status=accepted (belum ada)", r.status === 200 && r.data.incoming.length === 0);
  r = await call("GET", "/inbox?status=ngawur", { token: tokenB });
  check("F8-09", "Undangan", "Status filter tidak valid → 400", r.status === 400, `status ${r.status}`);

  r = await call("PATCH", `/invitations/${inv1Id}/respond`, { token: tokenA, body: { status: "accepted" } });
  check("F8-10", "Undangan", "Pengirim mencoba merespon undangannya sendiri → 403", r.status === 403, `status ${r.status}`);
  r = await call("DELETE", `/invitations/${inv1Id}`, { token: tokenB });
  check("F8-11", "Undangan", "Penerima mencoba membatalkan → 403", r.status === 403, `status ${r.status}`);
  r = await call("DELETE", `/invitations/${inv1Id}`, { token: tokenA });
  check("F8-12", "Undangan", "Pengirim membatalkan undangan pending → 200", r.status === 200, `status ${r.status}`);

  r = await invite(tokenA, userB?.id);
  const inv2Id = r.data?.id ?? r.data?.invitation?.id;
  r = await call("PATCH", `/invitations/${inv2Id}/respond`, { token: tokenB, body: { status: "rejected" } });
  check("F8-13", "Undangan", "Penerima menolak undangan", r.status === 200 && (r.data?.invitation?.status || r.data?.status) === "rejected", `status ${r.status}`);
  r = await call("PATCH", `/invitations/${inv2Id}/respond`, { token: tokenB, body: { status: "accepted" } });
  check("F8-14", "Undangan", "Merespon undangan yang sudah direspon → 409", r.status === 409, `status ${r.status}`);

  r = await invite(tokenA, userB?.id);
  const inv3Id = r.data?.id ?? r.data?.invitation?.id;
  check("F8-15", "Undangan", "Undang ulang setelah ditolak → 201", r.status === 201, `status ${r.status}`);
  r = await call("PATCH", `/invitations/${inv3Id}/respond`, { token: tokenB, body: { status: "accepted" } });
  check("F8-16", "Undangan", "Penerima menerima undangan → tim terbentuk", r.status === 200 && r.data?.receiverOpenToCollaborateDisabled === true, `status ${r.status}`);

  r = await call("GET", "/profil/me", { token: tokenB });
  check("F8-17", "Undangan", "FR-4: Open to Collaborate penerima otomatis false & terkunci", r.data?.openToCollaborate === false && r.data?.availabilityLocked === true);
  r = await call("PATCH", "/profil/me/availability", { token: tokenB, body: { openToCollaborate: true } });
  check("F8-18", "Undangan", "FR-4: mengaktifkan kembali saat terkunci → 409", r.status === 409, `status ${r.status}`);
  r = await call("GET", "/profil/me", { token: tokenA });
  check("F8-20", "Undangan", "Ketua: activeCollaborations berisi lomba QA & anggota", r.data?.activeCollaborations?.some((c) => c.competitionId === qaComp?.id && c.teammates?.some((t) => t.id === userB?.id)));

  // Tim QA penuh (teamSizeMax = 2) → undang orang lain harus ditolak
  r = await call("GET", "/matchmaking?openOnly=true&limit=100", { token: tokenA });
  const anotherOpen = (r.data?.data || []).find((u) => u.id !== userB?.id);
  if (anotherOpen) {
    r = await invite(tokenA, anotherOpen.id);
    check("F8-21", "Undangan", "Tim sudah penuh (teamSizeMax) → 409", r.status === 409, `status ${r.status}`);
  }
  r = await invite(tokenB, userA?.id);
  check("F8-22", "Undangan", "Anggota tim mengundang di lomba yang sama → ditolak", r.status === 409 || r.status === 400, `status ${r.status}`);

  r = await call("DELETE", `/lomba/${qaComp?.id}`, { token: tokenOrg });
  check("F8-23", "Organizer", "Hapus lomba yang sudah punya tim → 409", r.status === 409, `status ${r.status}`);

  r = await call("GET", "/dashboard", { token: tokenB });
  check("F8-24", "Dashboard", "Dashboard anggota: activeTeamsCount = 1 & availabilityLocked", r.data?.metrics?.activeTeamsCount === 1 && r.data?.user?.availabilityLocked === true);

  // ---------------- F9. RAPOR KOLABORASI ----------------
  r = await call("GET", "/reviews/teammates", { token: tokenA });
  const mate = (r.data || []).find((t) => t.teammate?.id === userB?.id);
  check("F9-01", "Rapor", "Rekan setim muncul, canReview=false karena lomba belum selesai", r.status === 200 && mate && mate.canReview === false);
  r = await call("POST", "/reviews", { token: tokenA, body: { revieweeId: userB?.id, competitionId: qaComp?.id, rating: 5, comment: "Kerja bagus sekali" } });
  check("F9-02", "Rapor", "Menilai sebelum lomba selesai → 400", r.status === 400, `status ${r.status}`);
  r = await call("POST", "/reviews", { token: tokenA, body: { revieweeId: userA?.id, competitionId: qaComp?.id, rating: 5, comment: "Saya hebat" } });
  check("F9-03", "Rapor", "Menilai diri sendiri → 400", r.status === 400, `status ${r.status}`);
  r = await call("POST", "/reviews", { token: tokenA, body: { revieweeId: userB?.id, competitionId: qaComp?.id, rating: 9, comment: "Kerja bagus sekali" } });
  check("F9-04", "Rapor", "Rating di luar 1–5 → 400", r.status === 400, `status ${r.status}`);

  r = await login("dimas@student.ac.id");
  const tokenDimas = r.data?.accessToken;
  r = await call("GET", "/reviews/teammates", { token: tokenDimas });
  const dimasMates = r.data || [];
  const reviewable = dimasMates.find((t) => t.canReview);
  const reviewed = dimasMates.find((t) => t.alreadyReviewed);
  check("F9-05", "Rapor", "Akun demo Dimas punya rekan pasca-lomba (canReview/alreadyReviewed)", dimasMates.length > 0, `${dimasMates.length} item, canReview: ${dimasMates.filter((t) => t.canReview).length}`);

  r = await call("POST", "/reviews", { token: tokenDimas, body: { revieweeId: userB?.id, competitionId: qaComp?.id, rating: 5, comment: "Bukan rekan saya" } });
  check("F9-06", "Rapor", "Menilai orang yang bukan rekan setim → 403/400", r.status === 403 || r.status === 400, `status ${r.status}`);

  if (reviewed) {
    r = await call("POST", "/reviews", { token: tokenDimas, body: { revieweeId: reviewed.teammate.id, competitionId: reviewed.competition.id, rating: 4, comment: "Review ganda untuk QA" } });
    check("F9-07", "Rapor", "Review ganda pada rekan & lomba yang sama → 409", r.status === 409, `status ${r.status}`);
  }

  if (process.env.RUN_REVIEW === "1" && reviewable) {
    const before = await call("GET", `/profil/${reviewable.teammate.id}`);
    r = await call("POST", "/reviews", { token: tokenDimas, body: { revieweeId: reviewable.teammate.id, competitionId: reviewable.competition.id, roleInTeam: reviewable.roleInTeam, rating: 4, comment: "Komunikatif dan tepat waktu (QA)." } });
    check("F9-08", "Rapor", "Kirim Rapor Kolaborasi valid → 201 + newReputationScore", r.status === 201 && typeof r.data?.newReputationScore === "number", `status ${r.status}, skor ${before.data?.reputationScore} → ${r.data?.newReputationScore}`);
  }

  r = await call("GET", `/reviews/user/${dimasMates[0]?.teammate?.id || 1}`);
  check("F9-09", "Rapor", "Rapor publik user: summary + breakdown 1–5", r.status === 200 && r.data?.summary && r.data.summary.ratingBreakdown && "5" in r.data.summary.ratingBreakdown);

  // ---------------- F10. LOGOUT ----------------
  r = await call("POST", "/auth/logout", { body: { refreshToken: refreshA3 } });
  check("F10-01", "Auth", "Logout mencabut refresh token", r.status === 200 || r.status === 201, `status ${r.status}`);
  r = await call("POST", "/auth/refresh", { body: { refreshToken: refreshA3 } });
  check("F10-02", "Auth", "Refresh token setelah logout → 401", r.status === 401, `status ${r.status}`);

  r = await login(emailB);
  const refreshB = r.data?.refreshToken;
  r = await call("POST", "/auth/logout-all", { token: r.data?.accessToken });
  check("F10-03", "Auth", "Logout dari semua perangkat", r.status === 200 || r.status === 201, `status ${r.status}`);
  r = await call("POST", "/auth/refresh", { body: { refreshToken: refreshB } });
  check("F10-04", "Auth", "Refresh setelah logout-all → 401", r.status === 401, `status ${r.status}`);

  // ---------------- RINGKASAN ----------------
  const failed = results.filter((x) => !x.pass);
  console.log(`\nTotal ${results.length} kasus — ${results.length - failed.length} PASS, ${failed.length} FAIL`);
  console.log(`Data QA dibuat: akun ${emailA} & ${emailB}, lomba "[QA] Lomba Uji ${stamp}" (id ${qaComp?.id}).`);
  if (process.env.QA_JSON) {
    const fs = await import("node:fs");
    fs.writeFileSync(process.env.QA_JSON, JSON.stringify({ stamp, emailA, emailB, qaCompId: qaComp?.id, results }, null, 2));
  }
  process.exitCode = failed.length ? 1 : 0;
}

main().catch((err) => {
  console.error("QA script error:", err);
  process.exitCode = 2;
});
