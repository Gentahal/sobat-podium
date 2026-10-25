export default function Button({
  variant = "primary",
  isActive = false,
  onClick,
  className = "",
  disabled = false,
  children,
  ...props
}) {
  let baseStyle = "font-bold text-xs transition-colors cursor-pointer";

  if (variant === "primary") {
    baseStyle =
      "flex-1 bg-[#D89201] hover:bg-[#FEC008] text-[#0C0C20] font-bold py-2 rounded-lg text-xs transition-colors cursor-pointer text-center";
  } else if (variant === "secondary") {
    baseStyle =
      "flex-1 bg-[#F3F4F6] hover:bg-[#E5E7EB] text-[#0C0C20] font-bold py-2 rounded-lg text-xs transition-colors cursor-pointer text-center";
  } else if (variant === "tab") {
    baseStyle = `px-4 py-1.5 rounded-full text-xs font-bold transition-colors whitespace-nowrap snap-center cursor-pointer ${
      isActive
        ? "bg-[#0C0C20] text-white"
        : "text-[#6B7280] hover:text-[#0C0C20]"
    }`;
  } else if (variant === "pagination") {
    baseStyle = `w-8 h-8 flex items-center justify-center rounded-lg text-sm font-bold transition-colors cursor-pointer ${
      isActive
        ? "bg-[#D89201] text-white"
        : "text-[#6B7280] hover:bg-gray-50 border border-transparent"
    }`;
  }

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`${baseStyle} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
