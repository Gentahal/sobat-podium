import { Hourglass, ShieldCheck, Trophy, UserPlus } from "lucide-react";

// Kartu angka statistik matchmaking
export default function MetrikCard({
  openTotal,
  facultyCount,
  skillCount,
  total,
}) {
  const matchmakingMetrics = [
    {
      value: typeof openTotal === "number" ? String(openTotal) : "-",
      label: "Mahasiswa Open to Collab",
      icon: UserPlus,
      iconContainer: "bg-gray-50 border-gray-100 text-gray-500",
      iconColor: "",
    },
    {
      value: `${facultyCount} Fakultas`,
      label: "Terverifikasi Lintas Disiplin",
      icon: Trophy,
      iconContainer: "bg-amber-50 border-amber-100 text-[#D89201]",
      iconColor: "text-[#D89201]",
    },
    {
      value: String(skillCount),
      label: "Ragam Skill Terdaftar",
      icon: Hourglass,
      iconContainer: "bg-gray-50 border-gray-100 text-gray-400",
      iconColor: "text-gray-500",
    },
    {
      value: String(total),
      label: "Mahasiswa Sesuai Filter",
      icon: ShieldCheck,
      iconContainer: "bg-emerald-50 border-emerald-100 text-emerald-500",
      iconColor: "text-emerald-500",
    },
  ];

  return (
    <aside className="bg-white rounded-[28px] p-6 border border-gray-100 shadow-sm space-y-5">
      <div className="flex items-center justify-between pb-1">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-available animate-pulse" />
          <h3 className="font-bold text-xs text-dark">Metrik Matchmaking</h3>
        </div>
        <span className="bg-[#E6F9F0] text-available text-[10px] font-semibold px-2.5 py-0.5 rounded-full">
          Live Update
        </span>
      </div>

      <p className="text-[11px] text-gray-500 leading-relaxed">
        Aktivitas kolaboratif antar fakultas terintegrasi se-kampus hari ini:
      </p>

      {matchmakingMetrics.map(({ value, label, icon: Icon, iconContainer, iconColor }, index) => (
        <div key={label}>
          {index > 0 && <div className="border-t border-gray-100 mb-5" />}
          <div className="flex items-center justify-between pt-1">
            <div>
              <div className="text-3xl font-extrabold text-dark tracking-tight">{value}</div>
              <div className="text-xs text-gray-500 mt-0.5">{label}</div>
            </div>
            <div className={`w-10 h-10 rounded-full border flex items-center justify-center ${iconContainer}`}>
              <Icon className={`w-4 h-4 ${iconColor}`} />
            </div>
          </div>
        </div>
      ))}

      <div className="p-3 bg-[#E6F9F0] border border-[#A7F3D0] rounded-xl text-[11px] text-emerald-900 leading-relaxed mt-4">
        🛡️ <strong className="font-bold">Sistem Anti-Free-Rider:</strong> Rekam jejak kontribusi dikunci melalui evaluasi sejawat tim otomatis di akhir perlombaan.
      </div>
    </aside>
  );
}
