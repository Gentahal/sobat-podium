import { Search } from "lucide-react";
import { ALL_FACULTY, ALL_ROLES } from "@/components/matchmaking/konstanta";

const roleOptions = [
  { name: "Hacker", label: "Hacker (Dev/Tech)", icon: "🖥️" },
  { name: "Hipster", label: "Hipster (UI/UX)", icon: "🎨" },
  { name: "Hustler", label: "Hustler (Biz/Pitch)", icon: "📈" },
];

// Baris filter atas: pencarian, fakultas, dan peran
export default function FilterBar({
  searchInput,
  onSearchChange,
  faculties,
  selectedFaculty,
  onFacultyChange,
  selectedRoles,
  onRoleClick,
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mt-3">
      <div className="flex items-center gap-3 w-full sm:w-auto">

        <div className="relative flex-1 sm:w-72">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Cari nama, jurusan, bio, atau skill"
            value={searchInput}
            onChange={(e) => onSearchChange(e.target.value)}
            className="bg-white border border-gray-200 text-xs rounded-full pl-9 pr-4 py-2.5 focus:outline-none focus:border-dark w-full transition-all shadow-2xs"
          />
        </div>

        {/* Pilih Fakultas */}
        <div className="relative">
          <select
            value={selectedFaculty}
            onChange={(e) => onFacultyChange(e.target.value)}
            className="bg-white border border-gray-200 text-xs rounded-full px-4 py-2.5 text-gray-700 font-medium focus:outline-none focus:border-dark cursor-pointer shadow-2xs appearance-none pr-8 max-w-55"
          >
            <option value={ALL_FACULTY}>Semua Fakultas (Terbuka)</option>
            {faculties.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
          <span className="text-gray-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-xs">▼</span>
        </div>
      </div>

      {/* button pilih peran */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
        <button
          type="button"
          onClick={() => onRoleClick(ALL_ROLES)}
          className={`text-xs font-bold px-4 py-2 rounded-full transition-all cursor-pointer border ${
            selectedRoles.includes(ALL_ROLES)
              ? "bg-dark text-white border-dark shadow-xs"
              : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50"
          }`}
        >
          Semua Peran
        </button>

        {roleOptions.map(({ name, label, icon }) => (
          <button
            key={name}
            type="button"
            onClick={() => onRoleClick(name)}
            className={`text-xs font-semibold px-4 py-2 rounded-full transition-all cursor-pointer border flex items-center gap-1.5 ${
              selectedRoles.includes(name)
                ? "bg-dark text-white border-dark shadow-xs font-bold"
                : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50"
            }`}
          >
            <span>{icon}</span> {label}
          </button>
        ))}
      </div>
    </div>
  );
}
