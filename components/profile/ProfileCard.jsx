export const FALLBACK_AVATAR = "/assets/sobatpodium/profile-3.png";

export const FACULTY_OPTIONS = [
  "Fakultas Informatika",
  "Fakultas Industri Kreatif",
  "Fakultas Ekonomi & Bisnis",
  "Fakultas Teknik Elektro",
  "Fakultas Komunikasi & Ilmu Sosial",
];

export function isValidHttpUrl(value) {
  if (!value || !value.trim()) return false;
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function computeCompleteness(profile) {
  if (!profile) return 0;
  const hasPortfolio =
    profile.portfolioLinks &&
    Object.values(profile.portfolioLinks).some((url) => Boolean(url && String(url).trim()));

  const checks = [
    Boolean(profile.name && String(profile.name).trim()),
    Boolean(profile.faculty && String(profile.faculty).trim()),
    Boolean(profile.major && String(profile.major).trim()),
    Boolean(profile.roleTitle && String(profile.roleTitle).trim()),
    Boolean(profile.bio && String(profile.bio).trim()),
    Boolean(profile.avatarUrl && String(profile.avatarUrl).trim()),
    Array.isArray(profile.skills) && profile.skills.length > 0,
    Boolean(hasPortfolio),
  ];
  return Math.round((checks.filter(Boolean).length / checks.length) * 100);
}

export default function ProfileCard({ title, action, children, className = "" }) {
  return (
    <section
      className={`rounded-3xl border border-gray-200 bg-white p-6 shadow-sm ${className}`}
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-[#0C0C20]">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}