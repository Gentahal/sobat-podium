import React from "react";
import { Check, Plus } from "lucide-react";

/**
 * SkillTag Atom Component
 * Chip for required skills:
 * - selected: Amber/Yellow active chip with checkmark (e.g. React.js, UI/UX Design)
 * - unselected: Soft beige/yellow tint chip (e.g. Figma, Tailwind CSS)
 * - isAddButton: Dashed border with "+" trigger
 */
export default function SkillTag({
  label,
  selected = false,
  isAddButton = false,
  onClick,
  className = "",
  ...props
}) {
  if (isAddButton) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-dashed border-gray-300 hover:border-gray-400 bg-white hover:bg-gray-50 text-gray-500 text-xs font-medium cursor-pointer transition-colors duration-150 select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D89201] focus-visible:ring-offset-1 ${className}`}
        {...props}
      >
        <Plus className="w-3.5 h-3.5 text-gray-400" aria-hidden="true" />
        <span>Tambah Skill Lain</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium transition-all duration-150 cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D89201] focus-visible:ring-offset-1 ${
        selected
          ? "bg-[#FEDC8A] border-2 border-[#D89201] text-gray-900 font-semibold shadow-xs"
          : "bg-[#FEDC8A]/45 hover:bg-[#FEDC8A]/75 text-gray-800 border border-transparent"
      } ${className}`}
      {...props}
    >
      {selected && (
        <Check className="w-3.5 h-3.5 text-gray-900 stroke-[3]" aria-hidden="true" />
      )}
      <span>{label}</span>
    </button>
  );
}

