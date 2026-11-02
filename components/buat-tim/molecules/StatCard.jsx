import React from "react";

/**
 * StatCard Molecule Component
 * Metric summary card displaying key recruitment statistics.
 * Props:
 * - icon: Lucide icon component
 * - iconBg: background color class for icon circle
 * - iconColor: icon color class
 * - value: Primary metric value (e.g. "1/3 Slot", "Min 4.5 ★")
 * - label: Subtitle label (e.g. "Terisi (Ketua)", "Filter Reputasi")
 */
export default function StatCard({
  icon: Icon,
  iconBg = "bg-amber-100",
  iconColor = "text-[#D89201]",
  value,
  label,
  className = "",
}) {
  return (
    <div
      className={`bg-white rounded-2xl border border-gray-200/80 p-3 sm:p-4 text-center flex flex-col items-center justify-center shadow-2xs hover:shadow-xs transition-shadow duration-150 ${className}`}
    >
      {/* Icon Circle */}
      {Icon && (
        <div
          className={`w-8 h-8 rounded-full ${iconBg} ${iconColor} flex items-center justify-center mb-1.5 shrink-0`}
        >
          <Icon className="w-4 h-4" />
        </div>
      )}

      {/* Main Metric Value */}
      <div className="font-bold text-sm sm:text-base text-gray-900 tracking-tight">
        {value}
      </div>

      {/* Metric Label */}
      <div className="text-[10px] sm:text-[11px] text-gray-500 font-medium mt-0.5 truncate w-full">
        {label}
      </div>
    </div>
  );
}

