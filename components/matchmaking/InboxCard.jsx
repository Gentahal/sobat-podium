import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

// Kartu pintasan ke inbox undangan
export default function InboxCard({ pendingInbox }) {
  return (
    <article className="bg-navajo rounded-3xl p-6 text-dark shadow-sm relative overflow-hidden border border-amber-200/60">
      <div className="inline-block bg-dark text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full mb-2">
        MANAGEMENT TIM
      </div>
      <h3 className="font-bold text-base text-dark mb-1">
        Sudah Menerima Undangan?
      </h3>
      <p className="text-xs text-dark/80 leading-relaxed mb-5">
        Cek pesan masuk dari ketua tim lomba lain dan konfirmasi ketersediaanmu secara formal dalam 1 klik tanpa rasa canggung.
      </p>

      <Link
        href="/inbox"
        className="bg-dark hover:bg-gray-800 text-white text-xs font-bold py-3 px-4 rounded-xl w-full text-center transition-colors cursor-pointer shadow-sm flex items-center justify-center gap-1.5"
      >
        <span>Buka Inbox Undangan ({pendingInbox ?? 0})</span>
        <ArrowUpRight className="w-4 h-4" />
      </Link>
    </article>
  );
}
