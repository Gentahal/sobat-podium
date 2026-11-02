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
  onSkillsChange,
  className = "",
}) {
  const [selectedSkills, setSelectedSkills] = useState(initialSkills);
  const [allSkills, setAllSkills] = useState(availableSkills);
  const [isAdding, setIsAdding] = useState(false);
  const [newSkillText, setNewSkillText] = useState("");

  const toggleSkill = (skill) => {
    let updated;
    if (selectedSkills.includes(skill)) {
      updated = selectedSkills.filter((s) => s !== skill);
    } else {
      updated = [...selectedSkills, skill];
    }
    setSelectedSkills(updated);
    onSkillsChange?.(updated);
  };

  const handleAddSkill = (e) => {
    e.preventDefault();
    if (!newSkillText.trim()) {
      setIsAdding(false);
      return;
    }
    const cleanSkill = newSkillText.trim();
    if (!allSkills.includes(cleanSkill)) {
      setAllSkills([...allSkills, cleanSkill]);
    }
    if (!selectedSkills.includes(cleanSkill)) {
      const updated = [...selectedSkills, cleanSkill];
      setSelectedSkills(updated);
      onSkillsChange?.(updated);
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
            <Tag className="w-4 h-4 text-gray-800 shrink-0" />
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
              value={newSkillText}
              onChange={(e) => setNewSkillText(e.target.value)}
              onBlur={handleAddSkill}
              placeholder="Ketik skill..."
              className="px-3 py-1 text-xs border border-[#D89201] rounded-full focus:outline-none focus:ring-1 focus:ring-[#D89201] w-28 bg-white"
            />
          </form>
        ) : (
          <SkillTag isAddButton={true} onClick={() => setIsAdding(true)} />
        )}
      </div>

      {/* Bottom Info Bar */}
      <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-xs">
        <span className="text-gray-500">
          Kandidat dengan {selectedSkills.length} skill ini diprioritaskan
        </span>
        <span className="font-bold text-[#92400E]">
          14 Kandidat Siap
        </span>
      </div>
    </section>
  );
}

