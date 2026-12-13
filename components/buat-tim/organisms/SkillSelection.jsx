import React, { useState } from "react";
import { Tag } from "lucide-react";
import Badge from "../atoms/Badge";
import SkillTag from "../atoms/SkillTag";

/**
 * SkillSelection Organism Component
 * Displays and allows selecting required skills for team matching.
 */
export default function SkillSelection({
  initialSkills = ["React.js", "UI/UX Design"],
  availableSkills = [
    "React.js",
    "UI/UX Design",
    "Tailwind CSS",
    "Figma",
    "Business Model",
    "User Research",
  ],
  selectedSkills: controlledSelectedSkills,
  matchedCount,
  onSkillsChange,
  className = "",
}) {
  const [internalSelected, setInternalSelected] = useState(initialSkills);
  const selectedSkills = controlledSelectedSkills ?? internalSelected;
  const [allSkills, setAllSkills] = useState(availableSkills);
  const [isAdding, setIsAdding] = useState(false);
  const [newSkillText, setNewSkillText] = useState("");

  const updateSelected = (updated) => {
    if (controlledSelectedSkills === undefined) setInternalSelected(updated);
    onSkillsChange?.(updated);
  };

  const toggleSkill = (skill) => {
    const updated = selectedSkills.includes(skill)
      ? selectedSkills.filter((s) => s !== skill)
      : [...selectedSkills, skill];
    updateSelected(updated);
  };

  const handleAddSkill = (e) => {
    e.preventDefault();
    const cleanSkill = newSkillText.trim();
    if (!cleanSkill) {
      setIsAdding(false);
      return;
    }
    const existing = allSkills.find(
      (s) => s.toLowerCase() === cleanSkill.toLowerCase()
    );
    const skillLabel = existing || cleanSkill;
    if (!existing) {
      setAllSkills([...allSkills, skillLabel]);
    }
    if (!selectedSkills.includes(skillLabel)) {
      updateSelected([...selectedSkills, skillLabel]);
    }
    setNewSkillText("");
    setIsAdding(false);
  };

  return (
    <section
      aria-label="Syarat Skill Tags"
      className={`bg-white rounded-3xl border border-gray-200/90 shadow-sm p-5 sm:p-6 space-y-4 ${className}`}
    >
      {/* Header */}
      <div>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Tag className="w-4 h-4 text-gray-800 shrink-0" aria-hidden="true" />
            <h3 className="text-sm sm:text-base font-bold text-gray-900 tracking-tight">
              Pilih Syarat Skill Tags
            </h3>
          </div>
          <Badge variant="counter">
            {selectedSkills.length} Aktif Terpilih
          </Badge>
        </div>
        <p className="text-xs text-gray-500 mt-1">
          Pilih keahlian wajib agar sistem mencocokkan profil kandidat paling akurat.
        </p>
      </div>

      {/* Skill Tag Cloud */}
      <div className="flex flex-wrap items-center gap-2 pt-1">
        {allSkills.map((skill) => (
          <SkillTag
            key={skill}
            label={skill}
            selected={selectedSkills.includes(skill)}
            onClick={() => toggleSkill(skill)}
          />
        ))}

        {isAdding ? (
          <form onSubmit={handleAddSkill} className="inline-flex items-center">
            <input
              type="text"
              autoFocus
              aria-label="Tambah skill baru"
              value={newSkillText}
              onChange={(e) => setNewSkillText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  setNewSkillText("");
                  setIsAdding(false);
                }
              }}
              onBlur={handleAddSkill}
              placeholder="Ketik skill..."
              className="px-3 py-1 text-xs border border-[#D89201] rounded-full focus:outline-none focus:ring-2 focus:ring-[#D89201] w-28 bg-white"
            />
          </form>
        ) : (
          <SkillTag isAddButton={true} onClick={() => setIsAdding(true)} />
        )}
      </div>

      {/* Bottom Info Bar */}
      <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-xs">
        <span className="text-gray-500">
          {selectedSkills.length > 0
            ? `Kandidat dengan ${selectedSkills.length} skill ini diprioritaskan`
            : "Menampilkan semua kandidat siap kolaborasi"}
        </span>
        <span className="font-bold text-[#92400E]">
          {typeof matchedCount === "number"
            ? `${matchedCount} Kandidat Siap`
            : "Memuat..."}
        </span>
      </div>
    </section>
  );
}

