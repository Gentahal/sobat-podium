import React from "react";
import { ArrowUpRight } from "lucide-react";

/**
 * Button Atom Component
 * Variants:
 * - primary: Gold CTA button ("Publikasikan", "Undang Instan")
 * - instant: Gold rounded pill with top-right arrow ("Undang Instan ↗")
 * - outline: Dashed or solid outline
 * - ghost: Text-only action with hover state
 * - dark: Dark solid button
 */
export default function Button({
  children,
  variant = "primary",
  size = "md",
  icon: Icon,
  showArrow = false,
  className = "",
  disabled = false,
  type = "button",
  onClick,
  ...props
}) {
  const baseStyles =
    "inline-flex items-center justify-center font-medium transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed select-none";

  const sizeStyles = {
    sm: "text-xs px-3.5 py-1.5 rounded-full gap-1.5",
    md: "text-xs sm:text-sm px-5 py-2.5 rounded-full gap-2",
    lg: "text-sm sm:text-base px-8 py-3 rounded-full gap-2 font-bold shadow-sm",
  };

  const variantStyles = {
    primary:
      "bg-[#D89201] hover:bg-[#B87A00] active:scale-[0.98] text-white font-bold shadow-sm hover:shadow-md",
    instant:
      "bg-[#D89201] hover:bg-[#B87A00] active:scale-[0.98] text-white text-xs font-semibold px-4 py-2 rounded-full shadow-xs gap-1",
    outline:
      "border border-dashed border-gray-300 hover:border-gray-400 bg-white hover:bg-gray-50 text-gray-600 text-xs px-3 py-1.5 rounded-full",
    ghost:
      "bg-transparent hover:bg-gray-100 text-[#D89201] hover:text-[#B87A00] text-xs font-semibold p-0",
    dark:
      "bg-[#0C0C20] hover:bg-[#D89201] text-white text-xs font-semibold px-4 py-2 rounded-full",
  };

  const selectedSize = variantStyles[variant]?.includes("px-")
    ? ""
    : sizeStyles[size] || sizeStyles.md;

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`${baseStyles} ${variantStyles[variant] || variantStyles.primary} ${selectedSize} ${className}`}
      {...props}
    >
      {Icon && <Icon className="w-4 h-4 shrink-0" />}
      {children}
      {showArrow && <ArrowUpRight className="w-3.5 h-3.5 shrink-0 stroke-[2.5]" />}
    </button>
  );
}

