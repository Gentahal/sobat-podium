import { ShieldCheck, Trophy } from "lucide-react";

export default function Badge({
  variant = "default",
  role,
  isOpen,
  verified,
  badgeText,
  skill,
  className = "",
  children,
}) {
  // Role Badge (Hipster, Hacker, Hustler)
  if (variant === "role" || role) {
    const isHipster = role?.includes("Hipster");
    const isHacker = role?.includes("Hacker");
    const isHustler = role?.includes("Hustler");

    let roleColor = "text-[#6B7280]";
    let roleBg = "bg-gray-100";

    if (isHipster) {
      roleColor = "text-[#92400E]";
      roleBg = "bg-[#FEF3C7]";
    } else if (isHacker) {
      roleColor = "text-[#1E3A8A]";
      roleBg = "bg-[#DBEAFE]";
    } else if (isHustler) {
      roleColor = "text-[#9D174D]";
      roleBg = "bg-[#FCE7F3]";
    }

    return (
      <span
        className={`text-[10px] font-bold px-2 py-1 rounded-md ${roleBg} ${roleColor} ${className}`}
      >
        {isHipster && "🎨 "}
        {isHacker && "💻 "}
        {isHustler && "📈 "}
        {role || children}
      </span>
    );
  }

  // Open Status Badge
  if (variant === "status" || isOpen !== undefined) {
    if (!isOpen) return null;
    return (
      <span
        className={`flex items-center gap-1 text-[10px] font-bold text-[#10B981] bg-[#D1FAE5] px-2 py-1 rounded-full ${className}`}
      >
        <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]"></span> Open
      </span>
    );
  }

  // Counter Badge (misal: "18 Tersedia")
  if (variant === "counter") {
    return (
      <span
        className={`px-2.5 py-0.5 rounded-full bg-[#D1FAE5] text-[#065F46] text-[10px] font-bold uppercase tracking-wider ${className}`}
      >
        {children}
      </span>
    );
  }

  // Verification / Anti Free-rider Badge
  if (variant === "verification" || verified !== undefined || badgeText) {
    const isVerified = Boolean(verified);
    return (
      <div
        className={`flex items-start gap-2 mb-3 bg-gray-50 border border-gray-100 p-2 rounded-lg text-[10px] text-[#4B5563] leading-snug ${className}`}
      >
        {isVerified ? (
          <ShieldCheck className="w-3.5 h-3.5 text-[#10B981] shrink-0 mt-0.5" />
        ) : (
          <Trophy className="w-3.5 h-3.5 text-[#D89201] shrink-0 mt-0.5" />
        )}
        <span>
          {isVerified
            ? "Anti Free-Rider Verified (100% On-Time)"
            : badgeText || children}
        </span>
      </div>
    );
  }

  // Skill Tag Badge
  if (variant === "skill" || skill) {
    return (
      <span
        className={`text-[10px] font-bold text-[#7A5200] px-2 py-1 rounded-md border bg-[#FEF3C7] border-[#FDE68A] ${className}`}
      >
        {skill || children}
      </span>
    );
  }

  // Default Badge
  return (
    <span
      className={`text-xs font-semibold px-2.5 py-1 rounded-full bg-gray-100 text-gray-800 ${className}`}
    >
      {children}
    </span>
  );
}
