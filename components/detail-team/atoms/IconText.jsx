import { Star } from "lucide-react";

export default function IconText({
  icon: Icon,
  text,
  subtext,
  variant = "default",
  className = "",
  children,
}) {
  if (variant === "rating") {
    return (
      <div
        className={`flex items-center gap-1 mt-1 text-[11px] font-medium text-[#6B7280] ${className}`}
      >
        <Star className="w-3.5 h-3.5 text-[#F59E0B] fill-current" />
        <span className="text-[#0C0C20] font-bold">{text}</span>
        {subtext && <span>({subtext})</span>}
        {children}
      </div>
    );
  }

  return (
    <div className={`flex items-center gap-1.5 ${className}`}>
      {Icon && <Icon className="w-4 h-4 shrink-0" />}
      {text && <span>{text}</span>}
      {children}
    </div>
  );
}
