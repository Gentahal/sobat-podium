import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export default function CompetitionCard({ competition }) {
  const {
    category,
    title,
    organizer,
    daysLeft,
    rolesNeeded,
    takPoints,
    level,
    prize,
    countdownLabel,
    id,
  } = competition;

  const urgent =
    typeof competition.urgent === "boolean" ? competition.urgent : daysLeft <= 7;

  return (
    <article className="rounded-3xl border border-[#E5E7EB] bg-white p-5 shadow-sm transition-shadow hover:shadow-md sm:p-6 flex flex-col h-full">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <span className="rounded-full border border-[#E5E7EB] bg-[#F3F4F6] px-3 py-1.5 text-xs font-medium text-[#0C0C20]">
          {category}
        </span>
        <span
          className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-bold ${
            urgent
              ? "border-[#DC2626] bg-[#FEE2E2] text-[#DC2626]"
              : "border-[#E5E7EB] bg-[#F3F4F6] text-[#0C0C20]"
          }`}
        >
          <span aria-hidden="true">{urgent ? "⏳" : "📅"}</span>
          {countdownLabel || `Sisa ${daysLeft} Hari`}
          {urgent && "!"}
        </span>
      </div>

      {/* Body */}
      <h3 className="mt-4 text-xl font-bold leading-snug text-[#0C0C20]">
        {title}
      </h3>
      <p className="mt-2 text-sm text-[#6B7280]">{organizer}</p>

      <p className="mt-5 text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
        Formasi Dicari:
      </p>
      <ul className="mt-2 flex flex-wrap gap-2">
        {rolesNeeded.map((role, i) => (
          <li
            key={role}
            className="rounded-full border border-[#D89201]/40 bg-[#FEDC8A] px-3 py-1.5 text-xs font-bold text-[#0C0C20]"
          >
            {i === 0 && "Butuh: "}
            {role}
          </li>
        ))}
      </ul>

      {/* Spacer to push footer to the bottom if cards have different heights */}
      <div className="flex-grow"></div>

      <hr className="my-5 border-[#E5E7EB]" />

      {/* Footer */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
        <span className="rounded-lg bg-[#EEF0FF] px-3 py-1.5 font-bold text-[#7A5200]">
          <span aria-hidden="true">🥇</span>{" "}
          {takPoints ? `${takPoints} Poin TAK` : `Tingkat ${level || "Nasional"}`}
        </span>
        <span className="size-1 rounded-full bg-[#6B7280]" aria-hidden="true" />
        <span className="font-medium text-[#6B7280]">Hadiah {prize}</span>
      </div>

      <Link
        href={`/competition/${id}`}
        className="mt-4 flex w-full items-center justify-center gap-2 rounded-full border border-[#E5E7EB] bg-[#F3F4F6] px-4 py-3.5 text-sm font-bold text-[#0C0C20] transition-colors hover:bg-[#FEDC8A]"
      >
        Detail &amp; Cari Tim
        <ArrowUpRight className="size-4" aria-hidden="true" />
      </Link>
    </article>
  );
}
