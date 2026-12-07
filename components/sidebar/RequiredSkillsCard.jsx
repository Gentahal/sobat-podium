import Image from "next/image";
import Link from "next/link";
import skillLogo from "@/public/images/skill-logo.png";
import { trendingSkills } from "@/data/competitionData"; // Pastikan path sesuai dengan struktur folder Anda

export default function RequiredSkillsCard({
  onSkillClick,
  skills = trendingSkills,
  activeSkill,
}) {
  return (
    <section className="bg-white rounded-3xl border border-[#E5E7EB] shadow-sm p-5 sm:p-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 mb-3">
        <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#0C0C20] text-white text-[11px] sm:text-xs font-semibold tracking-wide">
          Keahlian Paling Dibutuhkan
        </span>
        <Image
          src={skillLogo}
          alt="Skill"
          width={26}
          height={26}
          className="shrink-0"
        />
      </div>

      <p className="text-xs sm:text-sm text-[#6B7280] mb-5">
        Klik skill untuk langsung filter lomba yang sesuai:
      </p>

      {/* Skill Pills */}
      <div className="flex flex-wrap gap-2">
        {skills.map((skill) => (
          <button
            key={skill}
            type="button"
            onClick={() => onSkillClick?.(skill)}
            className={`px-3 py-1.5 rounded-full bg-[#FEDC8A] border shadow-sm text-[#0C0C20] text-[11px] sm:text-xs font-semibold hover:bg-[#FEC008] transition-colors cursor-pointer ${
              activeSkill === skill ? "border-[#0C0C20] border-2" : "border-[#D89201]/40"
            }`}
          >
            {skill}
          </button>
        ))}
      </div>

      <hr className="border-t border-[#E5E7EB] mt-6 mb-4" />

      <Link
        href="/matchmaking"
        className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#7A5200] hover:text-[#D89201] transition-colors"
      >
        Cari Rekan dengan Skill Ini di Matchmaking
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          className="w-4 h-4"
          aria-hidden="true"
        >
          <path d="M5 12h14m-6-6 6 6-6 6" />
        </svg>
      </Link>
    </section>
  );
}
