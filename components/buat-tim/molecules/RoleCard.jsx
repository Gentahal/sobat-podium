import React from "react";
import { Check } from "lucide-react";
import Badge from "../atoms/Badge";

/**
 * RoleCard Molecule Component
 * Used for selecting target team roles (Hacker, Hustler, Hipster).
 * Props:
 * - title: Role name (e.g. "Hacker", "Hustler")
 * - category: Category badge (e.g. "Teknis", "Bisnis")
 * - description: Details (e.g. "Frontend Dev (React / Flutter)")
 * - selected: Boolean
 * - onToggle: Callback
 */
export default function RoleCard({
  title,
  category,
  description,
  selected = false,
  onToggle,
  className = "",
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className={`w-full text-left p-3.5 rounded-xl transition-all duration-150 flex items-start gap-3 cursor-pointer select-none ${
        selected
          ? "border-2 border-[#D89201] bg-[#FFFBEB]/40 shadow-xs"
          : "border border-gray-200 bg-white hover:border-gray-300"
      } ${className}`}
    >
      {/* Checkbox indicator */}
      <div
        className={`w-4 h-4 rounded mt-0.5 flex items-center justify-center shrink-0 transition-colors ${
          selected
            ? "bg-[#D89201] text-white"
            : "border border-gray-300 bg-white text-transparent"
        }`}
      >
        <Check className="w-3 h-3 stroke-[3]" />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold text-gray-900">{title}</span>
          {category && <Badge variant="role">{category}</Badge>}
        </div>
        <p className="text-xs text-gray-500 mt-0.5 truncate">{description}</p>
      </div>
    </button>
  );
}

