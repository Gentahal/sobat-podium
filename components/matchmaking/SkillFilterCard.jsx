import { useState } from "react";
import { Check, Flame, Lightbulb } from "lucide-react";

const SKILL_PREVIEW_COUNT = 9;

// Kartu pilihan skill di kolom samping
export default function SkillFilterCard({ skills, selectedSkills, onToggleSkill }) {
  const [showAllSkills, setShowAllSkills] = useState(false);
  const visibleSkills = showAllSkills
    ? skills
    : skills.slice(0, SKILL_PREVIEW_COUNT);

  return (
    <article className="bg-white rounded-[28px] p-6 border border-gray-100 shadow-sm flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between mb-4">
          <span className="bg-dark text-white text-[10px] font-bold px-3 py-1.5 rounded-full flex items-center gap-1.5">
            <Flame className="w-3 h-3 text-amber-400 fill-amber-400" /> Skill Paling Dicari Pekan Ini
          </span>
          <span className="text-[10px] text-gray-400 font-semibold">{skills.length} Skill</span>
        </div>

        <h3 className="text-sm font-extrabold text-dark mb-1">
          Kombinasi Kunci Juara Podium
        </h3>
        <p className="text-[11px] text-gray-500 mb-4 leading-relaxed">
          Pilih keahlian di bawah untuk memfilter talenta spesifik secara instan:
        </p>

        {/* Daftar Tombol Skill Multi-Select */}
        <div className="flex flex-wrap gap-2">
          {visibleSkills.map((skillName) => {
            const isSelected = selectedSkills.includes(skillName);
            return (
              <button
                key={skillName}
                type="button"
                onClick={() => onToggleSkill(skillName)}
                className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-3 py-1.5 rounded-full transition-all cursor-pointer ${
                  isSelected
                    ? "bg-navajo text-dark border-2 border-goldenrod shadow-2xs"
                    : "bg-navajo/60 hover:bg-navajo text-dark border border-amber-200/80"
                }`}
              >
                <span>{skillName}</span>
                {isSelected && <Check className="w-3.5 h-3.5 text-dark font-extrabold ml-0.5" />}
              </button>
            );
          })}

          {skills.length > SKILL_PREVIEW_COUNT && (
            <button
              type="button"
              onClick={() => setShowAllSkills((v) => !v)}
              className="bg-gray-100 hover:bg-gray-200 text-gray-700 text-[11px] font-semibold px-3 py-1.5 rounded-full transition-colors cursor-pointer"
            >
              {showAllSkills
                ? "Tampilkan Lebih Sedikit"
                : `+${skills.length - SKILL_PREVIEW_COUNT} Skill Lainnya...`}
            </button>
          )}
        </div>
      </div>

      <div className="pt-4 mt-5 border-t border-gray-100 text-[11px] text-gray-400 flex items-center gap-1.5">
        <Lightbulb className="w-4 h-4 text-amber-500 shrink-0" />
        <span>Klik beberapa keahlian untuk memfilter instan seluruh profil di bawah.</span>
      </div>
    </article>
  );
}
