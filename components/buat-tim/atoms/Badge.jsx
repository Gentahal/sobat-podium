import React from "react";
import { CheckCircle2, Trophy, Star } from "lucide-react";

/**
 * Badge Atom Component
 * Variants:
 * - deadline / trophy: "Gemastik XVII - Sisa 2 Hari" (white pill with light pink/red text and trophy)
 * - success / available: "Tersedia" (emerald border, soft bg, green check)
 * - role: "Teknis", "Bisnis" (subtle neutral pill)
 * - counter: "2 Aktif Terpilih", "2 Peran Terpilih" (neutral pill with bold text)
 * - rating: "★ 4.9 (8 Lomba Selesai)" (warm amber tint pill)
 * - metric: "Tingkat Komitmen 99%", "Respon < 15 Mnt" (cool teal/cyan tint pill)
 */
export default function Badge({
  children,
  variant = "default",
  icon: Icon,
  className = "",
  ...props
}) {
  const baseStyles =
    "inline-flex items-center text-xs font-semibold rounded-full transition-colors";

  const variants = {
    default: "bg-gray-100 text-gray-700 px-2.5 py-0.5",
    trophy:
      "bg-white/95 text-[#DC2626] px-3.5 py-1 text-xs font-bold shadow-sm border border-red-100/60",
    available:
      "bg-emerald-50 text-[#10B981] border border-emerald-200/80 px-2.5 py-0.5 text-xs font-semibold",
    role: "bg-gray-100 text-gray-600 px-2 py-0.5 text-[10px] font-medium rounded-md",
    counter:
      "bg-[#F3F4F6] text-[#4B5563] px-3 py-1 text-xs font-medium border border-gray-200/60",
    rating:
      "bg-[#FEF3C7] text-[#92400E] border border-[#FDE68A] px-2.5 py-0.5 text-[11px] font-semibold",
    metric:
      "bg-[#E0F2FE] text-[#0369A1] border border-[#BAE6FD] px-2.5 py-0.5 text-[11px] font-medium",
    tealMetric:
      "bg-[#CCFBF1] text-[#0F766E] border border-[#99F6E4] px-2.5 py-0.5 text-[11px] font-medium",
  };

  const selectedVariantClass = variants[variant] || variants.default;

  return (
    <span className={`${baseStyles} ${selectedVariantClass} ${className}`} {...props}>
      {variant === "trophy" && !Icon && (
        <Trophy className="w-3.5 h-3.5 mr-1.5 text-[#DC2626] shrink-0" />
      )}
      {variant === "available" && !Icon && (
        <CheckCircle2 className="w-3.5 h-3.5 mr-1 text-[#10B981] shrink-0" />
      )}
      {variant === "rating" && !Icon && (
        <Star className="w-3 h-3 mr-1 text-[#D89201] fill-[#D89201] shrink-0" />
      )}
      {Icon && <Icon className="w-3.5 h-3.5 mr-1 shrink-0" />}
      {children}
    </span>
  );
}

