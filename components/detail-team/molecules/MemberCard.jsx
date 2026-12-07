import { Link as LinkIcon, FileText } from "lucide-react";
import Avatar from "../atoms/Avatar";
import Badge from "../atoms/Badge";
import Button from "../atoms/Button";
import IconText from "../atoms/IconText";

export default function MemberCard({ candidate, onInvite, onViewProfile }) {
  if (!candidate) return null;

  return (
    <div className="bg-white rounded-2xl border border-[#E5E7EB] p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col h-full">
      {/* Top Badges: Role & Open Status */}
      <div className="flex justify-between items-start mb-4">
        <Badge variant="role" role={candidate.role} />
        <Badge variant="status" isOpen={candidate.isOpen} />
      </div>

      {/* Member Info: Avatar, Name, Major & Rating */}
      <div className="flex items-center gap-3 mb-4">
        <Avatar
          src={candidate.image}
          alt={candidate.name}
          verified={candidate.verified}
        />
        <div>
          <h4 className="font-bold text-[#0C0C20] text-[15px] leading-tight">
            {candidate.name}
          </h4>
          <p className="text-[11px] text-[#6B7280] mt-0.5">{candidate.major}</p>
          <IconText
            variant="rating"
            text={candidate.rating}
            subtext={`${candidate.completed} Lomba Selesai`}
          />
        </div>
      </div>

      {/* Verification / Anti Free-Rider Badge */}
      {(candidate.verified || candidate.badge) && (
        <Badge
          variant="verification"
          verified={candidate.verified}
          badgeText={candidate.badge}
        />
      )}

      {/* Bio / Description */}
      <p className="text-xs text-[#6B7280] leading-relaxed mb-4 line-clamp-2">
        {candidate.desc}
      </p>

      {/* Skill Tags */}
      <div className="flex flex-wrap gap-1.5 mb-auto">
        {candidate.skills?.map((skill) => (
          <Badge key={skill} variant="skill" skill={skill} />
        ))}
      </div>

      {/* Portfolio Links */}
      <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-100">
        <span className="text-xs text-[#9CA3AF] font-medium">Portofolio:</span>
        <div className="flex items-center gap-2 text-[#6B7280]">
          {candidate.portfolioUrl ? (
            <a
              href={candidate.portfolioUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Buka portofolio"
            >
              <LinkIcon className="w-4 h-4 cursor-pointer hover:text-[#0C0C20] transition-colors" />
            </a>
          ) : (
            <LinkIcon className="w-4 h-4 cursor-pointer hover:text-[#0C0C20] transition-colors" />
          )}
          <FileText className="w-4 h-4 cursor-pointer hover:text-[#0C0C20] transition-colors" />
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-2 mt-4">
        <Button
          variant="primary"
          onClick={() => onInvite && onInvite(candidate)}
        >
          Undang ke Tim
        </Button>
        <Button
          variant="secondary"
          onClick={() => onViewProfile && onViewProfile(candidate)}
        >
          Lihat Profil
        </Button>
      </div>
    </div>
  );
}
