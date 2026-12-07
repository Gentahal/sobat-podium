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
