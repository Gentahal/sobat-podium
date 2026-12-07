"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { reviewsApi } from "@/lib/api";
import { useEscapeKey } from "@/lib/useEscapeKey";

export function teammateKey(item) {
  return `${item?.teammate?.id}-${item?.competition?.id}`;
}

/**
 * Modal Form Rapor Kolaborasi / Peer Review (US-07).
 * `teammates` = hasil GET /reviews/teammates; hanya item `canReview` yang bisa dipilih.
 * Submit → POST /reviews.
 */
export default function ReviewModal(props) {
  if (!props.open) return null;
  return <ReviewModalContent {...props} />;
}

function ReviewModalContent({ teammates = [], initialKey, onClose, onSubmitted }) {
  const reviewable = teammates.filter((t) => t.canReview);
  const first =
    reviewable.find((t) => teammateKey(t) === initialKey) || reviewable[0];
  const [selectedKey, setSelectedKey] = useState(first ? teammateKey(first) : "");
  const [rating, setRating] = useState(5);
  const [roleInTeam, setRoleInTeam] = useState(first?.roleInTeam || "");
  const [comment, setComment] = useState("");
  const [feedback, setFeedback] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  useEscapeKey(onClose);

  const selected = reviewable.find((t) => teammateKey(t) === selectedKey);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selected) {
      setFeedback("Pilih rekan setim yang akan dinilai.");
      return;
    }
    if (comment.trim().length < 5) {
      setFeedback("Ulasan minimal 5 karakter.");
      return;
    }

    setIsSubmitting(true);
    setFeedback("");
    try {
      const res = await reviewsApi.createReview({
        revieweeId: selected.teammate.id,
        competitionId: selected.competition.id,
        roleInTeam: roleInTeam.trim() || undefined,
        rating,
        comment: comment.trim(),
      });
      setFeedback("✓ Rapor Kolaborasi berhasil disimpan!");
      onSubmitted?.(res, selected);
      setTimeout(() => onClose?.(), 1200);
    } catch (err) {
      setFeedback(err?.message || "Gagal menyimpan Rapor Kolaborasi.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-xl border border-gray-100">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-extrabold text-[#0C0C20]">
            Form Rapor Kolaborasi (Peer Review)
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-gray-400 hover:text-[#0C0C20] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {reviewable.length === 0 ? (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-[#FFFBEB] border border-[#FDE68A] text-xs text-[#92400E] leading-relaxed">
              Belum ada rekan setim yang bisa dinilai. Rapor Kolaborasi dibuka
              setelah deadline lomba tim kamu lewat, dan setiap rekan hanya bisa
              dinilai satu kali per lomba.
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-full text-xs font-semibold text-gray-600 bg-gray-100 hover:bg-gray-200 cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#0C0C20] mb-1.5">
                Pilih Rekan Setim
              </label>
              <select
                value={selectedKey}
                onChange={(e) => {
                  setSelectedKey(e.target.value);
                  const next = reviewable.find((t) => teammateKey(t) === e.target.value);
                  setRoleInTeam(next?.roleInTeam || "");
                }}
                className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-xs text-[#0C0C20] focus:outline-none focus:border-[#D89201]"
              >
                {reviewable.map((item) => (
                  <option key={teammateKey(item)} value={teammateKey(item)}>
                    {item.teammate?.name} — {item.competition?.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0C0C20] mb-1.5">
                Peran Rekan di Tim
              </label>
              <input
                type="text"
                value={roleInTeam}
                onChange={(e) => setRoleInTeam(e.target.value)}
                placeholder="Contoh: Product Manager"
                className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-xs text-[#0C0C20] focus:outline-none focus:border-[#D89201]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0C0C20] mb-1.5">
                Rating Kontribusi (1 - 5 Bintang)
              </label>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition-colors ${
                      rating >= star
                        ? "bg-[#FEDC8A] border-[#D89201] text-[#0C0C20]"
                        : "bg-gray-50 border-gray-200 text-gray-400"
                    }`}
                  >
                    ★ {star}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0C0C20] mb-1.5">
                Ulasan Kinerja &amp; Komitmen
              </label>
              <textarea
                rows={3}
                required
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Tuliskan evaluasi jujur mengenai kontribusi rekan setim..."
                className="w-full rounded-xl border border-gray-200 p-3 text-xs text-[#0C0C20] focus:outline-none focus:border-[#D89201]"
              />
            </div>

            {feedback && (
              <p className="text-xs font-semibold text-[#D89201]">{feedback}</p>
            )}

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-full text-xs font-semibold text-gray-600 bg-gray-100 hover:bg-gray-200 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-5 py-2 rounded-full text-xs font-bold text-[#0C0C20] bg-[#D89201] hover:bg-[#FEC008] disabled:opacity-60 cursor-pointer"
              >
                {isSubmitting ? "Menyimpan..." : "Kirim Rapor"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
