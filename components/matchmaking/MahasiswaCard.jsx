import Link from "next/link";
import { ArrowUpRight, UserPlus } from "lucide-react";
import { formatRating } from "@/lib/api";
import Image from "next/image";

const FALLBACK_AVATAR ="images/profile/profile-1.png";

function extractFacultyCode(facultyStr = "") {
  const match = facultyStr.match(/\(([^)]+)\)/);
  return match ? match[1].toUpperCase() : facultyStr;
}

function portfolioCount(links) {
  return links ? Object.values(links).filter(Boolean).length : 0;
}


export default function MahasiswaCard({ student, isInvited, onInvite }) {
  const isOpen = Boolean(student.openToCollaborate);

  return (
    <article className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm flex flex-col justify-between hover:border-gray-200 transition-all">
      <div>
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="text-[10px] font-bold text-gray-400 tracking-wider uppercase line-clamp-1">
            {student.faculty}
          </span>
          <span
            className={`inline-flex items-center gap-1 border text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
              isOpen
                ? "bg-emerald-50 text-emerald-600 border-emerald-100"
                : "bg-gray-100 text-gray-500 border-gray-200"
            }`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${isOpen ? "bg-available" : "bg-gray-400"}`} />
            {isOpen ? "Open to Collab" : "Not Available"}
          </span>
        </div>

        <Link href={`/profil/${student.id}`} className="flex items-center gap-2.5 mb-2 group">
          <div className="w-10 h-10 rounded-full overflow-hidden bg-amber-100 shrink-0">
            <Image
              src={student.avatarUrl || FALLBACK_AVATAR}
              alt={student.name}
              className="w-full h-full object-cover"
            />
          </div>
          <div>
            <h4 className="text-sm font-bold text-dark group-hover:text-goldenrod transition-colors">{student.name}</h4>
            <div className="text-[11px] text-gray-500">
              {extractFacultyCode(student.faculty)} • {student.major || "-"} <span className="text-amber-500 font-bold ml-1">★ {formatRating(student.reputationScore)}</span>
            </div>
          </div>
        </Link>

        <p className="text-xs text-gray-600 leading-relaxed mb-4 line-clamp-3">
          {student.bio || "Belum menulis bio."}
        </p>

        <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">
          Peran &amp; Keahlian:
        </div>
        <div className="flex flex-wrap gap-1.5 mb-4">
          {student.roleTitle && (
            <span className="bg-dark text-white text-[10px] font-bold px-2.5 py-1 rounded-full">
              {student.roleTitle}
            </span>
          )}
          {(student.skills || []).slice(0, 4).map((skill) => (
            <span
              key={skill}
              className="bg-navajo text-dark text-[10px] font-bold px-2.5 py-1 rounded-full border border-amber-200/50"
            >
              {skill}
            </span>
          ))}
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between text-[11px] text-gray-400 pt-3 border-t border-gray-100 mb-3">
          <span>{portfolioCount(student.portfolioLinks)} Tautan Portofolio</span>
          <Link href={`/profil/${student.id}`} className="font-semibold text-dark hover:text-goldenrod flex items-center gap-0.5">
            Lihat Profil <ArrowUpRight className="w-3 h-3" />
          </Link>
        </div>

        <button
          type="button"
          disabled={!isOpen || isInvited}
          onClick={() => onInvite(student)}
          className={`w-full font-bold text-xs py-2.5 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 disabled:cursor-default ${
            isInvited
              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
              : isOpen
              ? "bg-goldenrod hover:bg-amber text-dark shadow-2xs"
              : "bg-gray-100 text-gray-400"
          }`}
        >
          <UserPlus className="w-3.5 h-3.5" />
          <span>
            {isInvited ? "Undangan Terkirim ✓" : isOpen ? "Undang ke Tim" : "Sedang Tidak Tersedia"}
          </span>
        </button>
      </div>
    </article>
  );
}
