import { getCountdownLabel } from "@/lib/api";

/** Bentuk objek lomba dari API → props CompetitionCard */
export function normalizeCompetition(item) {
  return {
    ...item,
    daysLeft: item.daysRemaining ?? 0,
    urgent: Boolean(item.isUrgent || item.isExpired),
    countdownLabel: getCountdownLabel(item),
    rolesNeeded:
      Array.isArray(item.requiredSkills) && item.requiredSkills.length > 0
        ? item.requiredSkills.slice(0, 3)
        : [`${item.teamSizeMin}–${item.teamSizeMax} Anggota`],
    prize: item.prizePool || "-",
  };
}

/**
 * Filter & skor ulang kandidat berdasarkan skill tag terpilih dan peran slot (opsional).
 * Rumus skor sejajar dengan backend (competitions.service.ts).
 */
export function filterCandidatesBySkills(
  candidates = [],
  selectedSkills = [],
  roleFilter = null
) {
  const roleQuery = String(roleFilter || "").trim().toLowerCase();
  const pool = roleQuery
    ? candidates.filter((u) =>
        String(u.roleTitle || "").toLowerCase().includes(roleQuery)
      )
    : candidates;

  const cleanSkills = selectedSkills
    .map((s) => String(s || "").trim().toLowerCase())
    .filter(Boolean);

  if (cleanSkills.length === 0) return pool;

  return pool
    .map((user) => {
      const userSkills = Array.isArray(user.skills) ? user.skills : [];
      const matchedSkills = userSkills.filter((skill) => {
        const lower = skill.toLowerCase();
        return cleanSkills.some(
          (req) => req.includes(lower) || lower.includes(req)
        );
      });
      // Bila filter peran aktif, tetap tampilkan kandidat berperannya dan urutkan berdasar kecocokan skill
      if (!roleQuery && matchedSkills.length === 0) return null;

      const matchedReqCount = cleanSkills.filter((req) =>
        userSkills.some((skill) => {
          const lower = skill.toLowerCase();
          return req.includes(lower) || lower.includes(req);
        })
      ).length;
      const skillRatio = matchedReqCount / cleanSkills.length;
      const availabilityBonus = user.openToCollaborate ? 20 : 0;
      const reputationBonus = (Number(user.reputationScore || 0) / 5) * 20;
      const matchScore = Math.min(
        100,
        Math.round(skillRatio * 60 + availabilityBonus + reputationBonus)
      );

      return { ...user, matchedSkills, matchScore };
    })
    .filter(Boolean)
    .sort(
      (a, b) =>
        b.matchScore - a.matchScore ||
        Number(b.reputationScore || 0) - Number(a.reputationScore || 0)
    );
}

const OPEN_ROLE_META = {
  hacker: {
    roleKey: "hacker",
    label: "+ Butuh Hacker",
    subtitle: "Frontend / Backend",
  },
  hustler: {
    roleKey: "hustler",
    label: "+ Butuh Hustler",
    subtitle: "Pitch Deck & Riset",
  },
};

/**
 * Susun slot formasi tim dinamis untuk DarkHeroSection:
 * [Ketua] → [Anggota Terisi (accepted)] → [Menunggu (pending)] → [Slot Kosong hingga teamSizeMax]
 */
export function buildFormationSlots({
  leader,
  teamSizeMax = 3,
  roles = { hacker: true, hustler: true },
  invitations = [],
} = {}) {
  const maxSlots = Math.max(1, Number(teamSizeMax) || 3);
  const slots = [
    {
      id: "leader",
      status: "leader",
      name: leader?.name || "Ketua Tim",
      major: leader?.major || "-",
      role: leader?.role || "Ketua",
      avatar: leader?.avatar,
    },
  ];

  const accepted = invitations.filter((inv) => inv.status === "accepted");
  const pending = invitations.filter((inv) => inv.status === "pending");
  const coveredRoleKeys = [];

  for (const inv of [...accepted, ...pending]) {
    if (slots.length >= maxSlots) break;
    const roleText = inv.role || inv.receiver?.roleTitle || "Anggota Tim";
    const lowerRole = roleText.toLowerCase();
    for (const key of Object.keys(OPEN_ROLE_META)) {
      if (lowerRole.includes(key)) coveredRoleKeys.push(key);
    }
    slots.push({
      id: `inv-${inv.id}`,
      status: inv.status === "accepted" ? "filled" : "pending",
      name: inv.receiver?.name || "Kandidat",
      major: inv.receiver?.faculty || "-",
      role: roleText.split("/")[0].trim(),
      avatar: inv.receiver?.avatarUrl,
    });
  }

  const remainingCovered = [...coveredRoleKeys];
  const openRoleQueue = Object.entries(roles || {})
    .filter(([, checked]) => Boolean(checked))
    .map(([key]) => key)
    .filter((key) => {
      const idx = remainingCovered.indexOf(key);
      if (idx !== -1) {
        remainingCovered.splice(idx, 1);
        return false;
      }
      return Boolean(OPEN_ROLE_META[key]);
    });

  let openIndex = 0;
  while (slots.length < maxSlots) {
    const roleKey = openRoleQueue[openIndex];
    const meta = roleKey
      ? OPEN_ROLE_META[roleKey]
      : { roleKey: null, label: "+ Butuh Anggota", subtitle: "Semua Peran" };
    slots.push({
      id: `open-${roleKey || "any"}-${openIndex}`,
      status: "open",
      ...meta,
    });
    openIndex += 1;
  }

  return slots;
}

/** Validasi nama tim pada halaman Buat Tim (min 3, maks 60 karakter) */
export function validateTeamName(name) {
  const trimmed = String(name || "").trim();
  if (!trimmed) return "Nama tim wajib diisi.";
  if (trimmed.length < 3) return "Nama tim minimal 3 karakter.";
  if (trimmed.length > 60) return "Nama tim maksimal 60 karakter.";
  return null;
}
