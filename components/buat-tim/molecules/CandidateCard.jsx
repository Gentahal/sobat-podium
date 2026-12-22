import React, { useState } from "react";
import { CheckCircle2, Check, Loader2 } from "lucide-react";
import Avatar from "../atoms/Avatar";
import Badge from "../atoms/Badge";
import Button from "../atoms/Button";

/**
 * CandidateCard Molecule Component
 * Combines candidate profile, credentials, rating, and invite action.
 * Props:
 * - name: Candidate name
 * - avatar: Image URL
 * - major: Department / Faculty
 * - role: Target Role (e.g. Hacker, Hustler)
 * - ratingText: e.g. "4.9 (8 Lomba Selesai)"
 * - metricText: e.g. "Tingkat Komitmen 99%" or "Respon < 15 Mnt"
 * - metricType: "commitment" | "response"
 * - onInvite: Optional callback
 */
export default function CandidateCard({
  id,
  name,
  avatar,
  major,
  role,
  ratingText,
  metricText,
  metricType = "commitment",
  initialInvited = false,
  onInvite,
  className = "",
}) {
  const [invited, setInvited] = useState(false);
  const [isInviting, setIsInviting] = useState(false);
  const isInvited = invited || initialInvited;

  const handleInvite = async (e) => {
    e.stopPropagation();
    if (isInviting || isInvited) return;
    setIsInviting(true);
    try {
      // onInvite boleh mengembalikan false bila undangan gagal dikirim
      const result = await onInvite?.(name, id);
      if (result !== false) setInvited(true);
    } finally {
      setIsInviting(false);
    }
  };

  return (
    <div
      className={`border border-gray-200/90 rounded-2xl p-4 bg-white hover:border-[#D89201]/40 hover:shadow-xs transition-all duration-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 ${className}`}
    >
      {/* Left: Avatar + Details */}
      <div className="flex items-center gap-3.5 min-w-0">
        <Avatar src={avatar} alt={name} size={48} isOnline={true} />

        <div className="min-w-0 flex-1">
          {/* Name & Verified Badge */}
          <div className="flex items-center gap-1.5">
            <h4 className="text-sm font-bold text-gray-900 truncate">{name}</h4>
            <CheckCircle2 className="w-3.5 h-3.5 text-[#D89201] fill-[#D89201] text-white shrink-0" />
          </div>

          {/* Department & Role */}
          <p className="text-xs text-gray-500 font-medium">
            {major} • <span className="text-gray-700">{role}</span>
          </p>

          {/* Badges Row */}
          <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
            <Badge variant="rating">
              {ratingText}
            </Badge>

            <Badge
              variant={metricType === "commitment" ? "tealMetric" : "metric"}
            >
              {metricText}
            </Badge>
          </div>
        </div>
      </div>

      {/* Right: Action Button */}
      <div className="shrink-0 flex items-center justify-end">
        {isInvited ? (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 bg-emerald-50 border border-emerald-200 px-3.5 py-1.5 rounded-full">
            <Check className="w-3.5 h-3.5" aria-hidden="true" />
            Terkirim
          </span>
        ) : (
          <Button
            variant="instant"
            showArrow={!isInviting}
            disabled={isInviting}
            aria-busy={isInviting}
            onClick={handleInvite}
          >
            {isInviting ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                Mengirim...
              </>
            ) : (
              "Undang Instan"
            )}
          </Button>
        )}
      </div>
    </div>
  );
}

