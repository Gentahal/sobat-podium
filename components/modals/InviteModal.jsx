"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { fillInvitationTemplate, invitationsApi } from "@/lib/api";
import { useEscapeKey } from "@/lib/useEscapeKey";

/**
 * Modal "Undang ke Tim" (US-06).
 * Mengambil opsi dari GET /invitations/form-options lalu POST /invitations.
 * Gaya mengikuti modal Rapor Kolaborasi yang sudah ada.
 */
export default function InviteModal(props) {
  if (!props.open || !props.receiver) return null;
  return <InviteModalContent key={props.receiver.id} {...props} />;
}

function InviteModalContent({
  receiver,
  defaultCompetitionId,
  defaultRole,
  messageNote,
  onClose,
  onSent,
}) {
  // Catatan tambahan (mis. alasan kecocokan dari AI Matcher) ditempel di akhir pesan
  const withNote = (text) =>
    messageNote ? `${text}${text ? "\n\n" : ""}${messageNote}` : text;

  const [options, setOptions] = useState({
    competitions: [],
    suggestedRoles: [],
    messageTemplates: [],
  });
  const [isLoading, setIsLoading] = useState(true);
  const [competitionId, setCompetitionId] = useState("");
  const [role, setRole] = useState("");
  const [templateId, setTemplateId] = useState("");
  const [message, setMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [feedback, setFeedback] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  useEscapeKey(onClose);

  useEffect(() => {
    let active = true;

    invitationsApi
      .getFormOptions()
      .then((res) => {
        if (!active) return;
        const competitions = res?.competitions || [];
        const templates = res?.messageTemplates || [];
        setOptions({
          competitions,
          suggestedRoles: res?.suggestedRoles || [],
          messageTemplates: templates,
        });

        const initialCompetition =
          competitions.find((c) => String(c.id) === String(defaultCompetitionId)) ||
          competitions[0];
        const initialRole = defaultRole || receiver?.roleTitle || "";
        setCompetitionId(initialCompetition ? String(initialCompetition.id) : "");
        setRole(initialRole);
        setTemplateId(templates[0]?.id || "");
        setMessage(
          withNote(
            fillInvitationTemplate(templates[0]?.template, {
              receiverName: receiver?.name,
              competitionTitle: initialCompetition?.title,
              role: initialRole,
            })
          )
        );
      })
      .catch((err) => {
        if (active) setFeedback(err?.message || "Gagal memuat opsi undangan.");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
    // Opsi dimuat sekali saat modal dibuka
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selectedCompetition = options.competitions.find(
    (c) => String(c.id) === String(competitionId)
  );

  const applyTemplate = (nextTemplateId, nextCompetitionId, nextRole) => {
    const tpl = options.messageTemplates.find((t) => t.id === nextTemplateId);
    if (!tpl) return;
    const comp = options.competitions.find(
      (c) => String(c.id) === String(nextCompetitionId)
    );
    setMessage(
      withNote(
        fillInvitationTemplate(tpl.template, {
          receiverName: receiver?.name,
          competitionTitle: comp?.title,
          role: nextRole,
        })
      )
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFieldErrors({});
    setFeedback("");

    if (!competitionId) {
      setFieldErrors({ competitionId: "Pilih lomba tujuan terlebih dahulu" });
      return;
    }
    if (!role.trim()) {
      setFieldErrors({ role: "Peran wajib diisi" });
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await invitationsApi.sendInvitation({
        receiverId: receiver.id,
        competitionId,
        role: role.trim(),
        message: message.trim(),
      });
      setFeedback(`✓ Undangan formal berhasil dikirim ke ${receiver.name}!`);
      onSent?.(res, { competitionId: Number(competitionId) });
      setTimeout(() => onClose?.(), 1000);
    } catch (err) {
      setFieldErrors(err?.fieldErrors || {});
      setFeedback(err?.message || "Gagal mengirim undangan.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-xl border border-gray-100 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-extrabold text-[#0C0C20]">
              Kirim Undangan Formal
            </h3>
            <p className="text-[11px] text-gray-500 mt-0.5">
              Kepada: <strong className="text-[#0C0C20]">{receiver?.name}</strong>
              {receiver?.roleTitle ? ` • ${receiver.roleTitle}` : ""}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-gray-400 hover:text-[#0C0C20] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {isLoading ? (
          <div className="space-y-3 animate-pulse">
            <div className="h-9 rounded-xl bg-gray-100" />
            <div className="h-9 rounded-xl bg-gray-100" />
            <div className="h-24 rounded-xl bg-gray-100" />
          </div>
        ) : options.competitions.length === 0 ? (
          <div className="p-4 rounded-2xl bg-[#FFFBEB] border border-[#FDE68A] text-xs text-[#92400E] leading-relaxed">
            Belum ada lomba aktif yang bisa dipilih. Undangan hanya bisa dikirim
            untuk lomba yang belum lewat deadline.
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#0C0C20] mb-1.5">
                Target Lomba
              </label>
              <select
                value={competitionId}
                onChange={(e) => {
                  setCompetitionId(e.target.value);
                  applyTemplate(templateId, e.target.value, role);
                }}
                className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-xs text-[#0C0C20] focus:outline-none focus:border-[#D89201]"
              >
                {options.competitions.map((c) => (
                  <option key={c.id} value={String(c.id)}>
                    {c.title}
                  </option>
                ))}
              </select>
              {selectedCompetition && (
                <p className="text-[10px] text-gray-400 mt-1">
                  {selectedCompetition.category} • Tim {selectedCompetition.teamSizeMin}–
                  {selectedCompetition.teamSizeMax} orang
                </p>
              )}
              {fieldErrors.competitionId && (
                <p className="text-[11px] text-red-500 mt-1">{fieldErrors.competitionId}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0C0C20] mb-1.5">
                Peran yang Ditawarkan
              </label>
              <input
                type="text"
                list="invite-role-options"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                onBlur={() => applyTemplate(templateId, competitionId, role)}
                placeholder="Contoh: Hipster / UI/UX Designer"
                className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-xs text-[#0C0C20] focus:outline-none focus:border-[#D89201]"
              />
              <datalist id="invite-role-options">
                {options.suggestedRoles.map((r) => (
                  <option key={r} value={r} />
                ))}
              </datalist>
              {fieldErrors.role && (
                <p className="text-[11px] text-red-500 mt-1">{fieldErrors.role}</p>
              )}
            </div>

            {options.messageTemplates.length > 0 && (
              <div>
                <label className="block text-xs font-bold text-[#0C0C20] mb-1.5">
                  Template Pesan
                </label>
                <div className="flex flex-wrap gap-2">
                  {options.messageTemplates.map((tpl) => (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => {
                        setTemplateId(tpl.id);
                        applyTemplate(tpl.id, competitionId, role);
                      }}
                      className={`px-3 py-1.5 rounded-xl text-[11px] font-bold border cursor-pointer transition-colors ${
                        templateId === tpl.id
                          ? "bg-[#FEDC8A] border-[#D89201] text-[#0C0C20]"
                          : "bg-gray-50 border-gray-200 text-gray-500"
                      }`}
                    >
                      {tpl.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-[#0C0C20] mb-1.5">
                Pesan Undangan
              </label>
              <textarea
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full rounded-xl border border-gray-200 p-3 text-xs text-[#0C0C20] focus:outline-none focus:border-[#D89201]"
              />
              {fieldErrors.message && (
                <p className="text-[11px] text-red-500 mt-1">{fieldErrors.message}</p>
              )}
            </div>

            {feedback && (
              <p
                className={`text-xs font-semibold ${
                  feedback.startsWith("✓") ? "text-[#10B981]" : "text-[#DC2626]"
                }`}
              >
                {feedback}
              </p>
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
                {isSubmitting ? "Mengirim..." : "Kirim Undangan"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
