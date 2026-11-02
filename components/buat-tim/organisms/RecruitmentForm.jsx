import React, { useState } from "react";
import { Edit3, Zap, Check } from "lucide-react";
import Badge from "../atoms/Badge";
import FormField from "../molecules/FormField";
import RoleCard from "../molecules/RoleCard";

/**
 * RecruitmentForm Organism Component
 * Handles the specification form: Team Name, Target Competition & Division,
 * Open Role Requirements, and Formal Invitation Preview.
 */
export default function RecruitmentForm({
  teamName: initialTeamName = "Tim UX Nusantara",
  competition: initialCompetition = "GEMASTIK XVII: Divisi UX Design (Puspresnas)",
  onFormChange,
  className = "",
}) {
  const [teamName, setTeamName] = useState(initialTeamName);
  const [competition, setCompetition] = useState(initialCompetition);
  const [roles, setRoles] = useState({
    hacker: true,
    hustler: true,
  });

  const [isEditingMessage, setIsEditingMessage] = useState(false);
  const [inviteMessage, setInviteMessage] = useState(
    `"Halo Rekan! Berdasarkan portfolio dan riwayat kompetisimu di SobatPodium, saya mengundangmu untuk bergabung dalam ${teamName} pada cabang ${competition}. Jadwal sprint mingguan fleksibel dan target podium juara 1 nasional. Mari berkolaborasi!"`
  );

  const toggleRole = (roleKey) => {
    const updated = { ...roles, [roleKey]: !roles[roleKey] };
    setRoles(updated);
    onFormChange?.({ teamName, competition, roles: updated });
  };

  const handleTeamNameChange = (e) => {
    const val = e.target.value;
    setTeamName(val);
    onFormChange?.({ teamName: val, competition, roles });
  };

  const handleCompetitionChange = (e) => {
    const val = e.target.value;
    setCompetition(val);
    onFormChange?.({ teamName, competition: val, roles });
  };

  const selectedRolesCount = Object.values(roles).filter(Boolean).length;

  const competitionOptions = [
    {
      value: "GEMASTIK XVII: Divisi UX Design (Puspresnas)",
      label: "GEMASTIK XVII: Divisi UX Design (Puspresnas)",
    },
    {
      value: "GEMASTIK XVII: Divisi Software Development",
      label: "GEMASTIK XVII: Divisi Software Development",
    },
    {
      value: "GEMASTIK XVII: Divisi Data Mining",
      label: "GEMASTIK XVII: Divisi Data Mining",
    },
    {
      value: "PKM-KC 2026: Karsa Cipta Inovasi",
      label: "PKM-KC 2026: Karsa Cipta Inovasi",
    },
    {
      value: "LIDM 2026: Inovasi Pembelajaran Digital",
      label: "LIDM 2026: Inovasi Pembelajaran Digital",
    },
  ];

  return (
    <section
      aria-label="Spesifikasi Rekrutmen"
      className={`bg-white rounded-3xl border border-gray-200/90 shadow-sm p-6 sm:p-7 space-y-6 ${className}`}
    >
      {/* Header */}
      <div>
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base sm:text-lg font-bold text-gray-900 tracking-tight">
            Spesifikasi Ruang Rekrutmen
          </h2>
          <span className="text-xs text-gray-400 font-medium shrink-0">
            Waktu isi ~1.5 menit
          </span>
        </div>
        <p className="text-xs text-gray-500 mt-1">
          Lengkapi profil tim untuk memaksimalkan rekomendasi algoritma.
        </p>
      </div>

      {/* 1. Nama Tim Kompetisi */}
      <FormField
        id="team-name"
        label="Nama Tim Kompetisi"
        value={teamName}
        onChange={handleTeamNameChange}
        placeholder="Masukkan nama tim..."
        statusBadge={<Badge variant="available">Tersedia</Badge>}
      />

      {/* 2. Pilih Target Lomba & Divisi */}
      <FormField
        id="competition-select"
        label="Pilih Target Lomba & Divisi"
        type="select"
        value={competition}
        onChange={handleCompetitionChange}
        options={competitionOptions}
      />

      {/* 3. Kebutuhan Peran yang Dicari */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-sm font-bold text-gray-900 select-none">
            Kebutuhan Peran yang Dicari (Slot Terbuka)
          </label>
          <span className="text-xs font-semibold text-[#D89201]">
            {selectedRolesCount} Peran Terpilih
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <RoleCard
            title="Hacker"
            category="Teknis"
            description="Frontend Dev (React / Flutter)"
            selected={roles.hacker}
            onToggle={() => toggleRole("hacker")}
          />
          <RoleCard
            title="Hustler"
            category="Bisnis"
            description="Pitching, BMC & Validasi Pasar"
            selected={roles.hustler}
            onToggle={() => toggleRole("hustler")}
          />
        </div>
      </div>

      {/* 4. Pratinjau Undangan Formal Otomatis */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-gray-900 select-none">
            Pratinjau Undangan Formal Otomatis
          </h3>
          <button
            type="button"
            onClick={() => setIsEditingMessage(!isEditingMessage)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#D89201] hover:text-[#B87A00] transition-colors cursor-pointer select-none"
          >
            {isEditingMessage ? (
              <>
                <Check className="w-3.5 h-3.5" />
                Simpan Pesan
              </>
            ) : (
              <>
                <Edit3 className="w-3.5 h-3.5" />
                Kustomisasi Pesan
              </>
            )}
          </button>
        </div>

        <div className="bg-[#F9FAFB] border border-gray-200/90 rounded-2xl p-4 sm:p-5 relative transition-all">
          {isEditingMessage ? (
            <textarea
              rows={4}
              value={inviteMessage}
              onChange={(e) => setInviteMessage(e.target.value)}
              className="w-full bg-white border border-gray-300 rounded-xl p-3 text-xs sm:text-sm text-gray-700 italic focus:outline-none focus:ring-2 focus:ring-[#D89201]/50"
            />
          ) : (
            <p className="text-xs sm:text-[13px] text-gray-700 italic leading-relaxed">
              {inviteMessage}
            </p>
          )}

          <div className="flex items-center gap-1.5 mt-3 pt-2 text-[11px] text-gray-500 font-medium">
            <Zap className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
            <span>Bebas canggung, auto-personalize nama kandidat</span>
          </div>
        </div>
      </div>
    </section>
  );
}

