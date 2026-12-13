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
 * Filter & skor ulang kandidat berdasarkan skill tag terpilih.
 * Rumus skor sejajar dengan backend (competitions.service.ts).
 */
export function filterCandidatesBySkills(candidates = [], selectedSkills = []) {
  const cleanSkills = selectedSkills
    .map((s) => String(s || "").trim().toLowerCase())
    .filter(Boolean);

  if (cleanSkills.length === 0) return candidates;

  return candidates
    .map((user) => {
      const userSkills = Array.isArray(user.skills) ? user.skills : [];
      const matchedSkills = userSkills.filter((skill) => {
        const lower = skill.toLowerCase();
        return cleanSkills.some(
          (req) => req.includes(lower) || lower.includes(req)
        );
      });
      if (matchedSkills.length === 0) return null;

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
