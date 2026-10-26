import { ChevronRight } from "lucide-react";

export default function Breadcrumb({ label = "Lomba" }) {
  return (
    <nav
      aria-label="Breadcrumb"
      className="flex items-center gap-1 text-[#D89201] text-sm font-bold uppercase"
    >
      {label}
      <ChevronRight className="w-4 h-4" />
    </nav>
  );
}
