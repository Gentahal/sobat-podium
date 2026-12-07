"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ChevronRight, Pencil, Plus, Trash2, X } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import {
  competitionsApi,
  formatDate,
  getCountdownLabel,
  isOrganizer,
  unwrapList,
} from "@/lib/api";
import { useAuth } from "@/lib/useAuth";
import { useEscapeKey } from "@/lib/useEscapeKey";

const LEVEL_OPTIONS = ["Internal Kampus", "Regional", "Nasional", "Internasional"];

const EMPTY_FORM = {
  title: "",
  organizer: "",
  category: "",
  level: "Nasional",
  description: "",
  requirements: "",
  requiredSkills: "",
  prizePool: "",
  registrationUrl: "",
  posterUrl: "",
  deadline: "",
  teamSizeMin: 1,
  teamSizeMax: 3,
};

const inputClass =
  "w-full rounded-xl border border-gray-200 px-3 py-2.5 text-xs text-[#0C0C20] focus:outline-none focus:border-[#D89201]";

/** ISO → nilai input datetime-local (zona waktu lokal) */
function toLocalInput(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  const offset = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - offset).toISOString().slice(0, 16);
}

function competitionToForm(c) {
  return {
    title: c.title || "",
    organizer: c.organizer || "",
    category: c.category || "",
    level: c.level || "Nasional",
    description: c.description || "",
    requirements: (c.requirements || []).join("\n"),
    requiredSkills: (c.requiredSkills || []).join(", "),
    prizePool: c.prizePool || "",
    registrationUrl: c.registrationUrl || "",
    posterUrl: c.posterUrl || "",
    deadline: toLocalInput(c.deadline),
    teamSizeMin: c.teamSizeMin ?? 1,
    teamSizeMax: c.teamSizeMax ?? 3,
  };
}

function formToPayload(form) {
  const payload = {
    title: form.title.trim(),
    organizer: form.organizer.trim(),
    category: form.category.trim(),
    level: form.level,
    description: form.description.trim(),
    requirements: form.requirements
      .split("\n")
      .map((r) => r.trim())
      .filter(Boolean),
    requiredSkills: form.requiredSkills
      .split(",")
      .map((r) => r.trim())
      .filter(Boolean),
    deadline: form.deadline ? new Date(form.deadline).toISOString() : "",
    teamSizeMin: Number(form.teamSizeMin),
    teamSizeMax: Number(form.teamSizeMax),
  };
  if (form.prizePool.trim()) payload.prizePool = form.prizePool.trim();
  if (form.registrationUrl.trim()) payload.registrationUrl = form.registrationUrl.trim();
  if (form.posterUrl.trim()) payload.posterUrl = form.posterUrl.trim();
  return payload;
}

function Field({ label, error, children, className = "" }) {
  return (
    <label className={`block ${className}`}>
      <span className="block text-xs font-bold text-[#0C0C20] mb-1.5">{label}</span>
      {children}
      {error && <span className="block text-[11px] text-red-500 mt-1">{error}</span>}
    </label>
  );
}

function CompetitionFormModal({ initial, categories, onClose, onSaved }) {
  const isEdit = Boolean(initial?.id);
  const [form, setForm] = useState(initial ? competitionToForm(initial) : EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [feedback, setFeedback] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  useEscapeKey(onClose);

  const set = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFieldErrors({});
    setFeedback("");
    setIsSubmitting(true);
    try {
      const payload = formToPayload(form);
      const saved = isEdit
        ? await competitionsApi.update(initial.id, payload)
        : await competitionsApi.create(payload);
      onSaved?.(saved);
      onClose?.();
    } catch (err) {
      setFieldErrors(err?.fieldErrors || {});
      setFeedback(err?.message || "Gagal menyimpan lomba.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-xl border border-gray-100 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-extrabold text-[#0C0C20]">
            {isEdit ? "Ubah Data Lomba" : "Publikasikan Lomba Baru"}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-gray-400 hover:text-[#0C0C20] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Field label="Judul Lomba *" error={fieldErrors.title}>
            <input className={inputClass} value={form.title} onChange={set("title")} required />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Penyelenggara *" error={fieldErrors.organizer}>
              <input className={inputClass} value={form.organizer} onChange={set("organizer")} required />
            </Field>
            <Field label="Kategori *" error={fieldErrors.category}>
              <input
                className={inputClass}
                list="competition-category-options"
                value={form.category}
                onChange={set("category")}
                placeholder="UI/UX, Business Case, ..."
                required
              />
              <datalist id="competition-category-options">
                {categories.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Tingkat" error={fieldErrors.level}>
              <select className={inputClass} value={form.level} onChange={set("level")}>
                {LEVEL_OPTIONS.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Min. Anggota" error={fieldErrors.teamSizeMin}>
              <input
                type="number"
                min={1}
                max={20}
                className={inputClass}
                value={form.teamSizeMin}
                onChange={set("teamSizeMin")}
              />
            </Field>
            <Field label="Maks. Anggota" error={fieldErrors.teamSizeMax}>
              <input
                type="number"
                min={1}
                max={20}
                className={inputClass}
                value={form.teamSizeMax}
                onChange={set("teamSizeMax")}
              />
            </Field>
          </div>

          <Field label="Deskripsi *" error={fieldErrors.description}>
            <textarea
              rows={3}
              className={inputClass}
              value={form.description}
              onChange={set("description")}
              required
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Persyaratan (satu per baris)"
              error={fieldErrors.requirements || fieldErrors["requirements.0"]}
            >
              <textarea
                rows={3}
                className={inputClass}
                value={form.requirements}
                onChange={set("requirements")}
              />
            </Field>
            <Field
              label="Skill Dibutuhkan (pisahkan koma)"
              error={fieldErrors.requiredSkills}
            >
              <textarea
                rows={3}
                className={inputClass}
                value={form.requiredSkills}
                onChange={set("requiredSkills")}
                placeholder="Figma, React, Pitching"
              />
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Deadline Pendaftaran *" error={fieldErrors.deadline}>
              <input
                type="datetime-local"
                className={inputClass}
                value={form.deadline}
                onChange={set("deadline")}
                required
              />
            </Field>
            <Field label="Total Hadiah" error={fieldErrors.prizePool}>
              <input className={inputClass} value={form.prizePool} onChange={set("prizePool")} placeholder="Rp 5.000.000" />
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="URL Pendaftaran" error={fieldErrors.registrationUrl}>
              <input
                type="url"
                className={inputClass}
                value={form.registrationUrl}
                onChange={set("registrationUrl")}
                placeholder="https://..."
              />
            </Field>
            <Field label="URL Poster" error={fieldErrors.posterUrl}>
              <input
                type="url"
                className={inputClass}
                value={form.posterUrl}
                onChange={set("posterUrl")}
                placeholder="https://..."
              />
            </Field>
          </div>

          {feedback && <p className="text-xs font-semibold text-[#DC2626]">{feedback}</p>}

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
              {isSubmitting ? "Menyimpan..." : isEdit ? "Simpan Perubahan" : "Publikasikan"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// Kelola Lomba — khusus role organizer (US-03 FR kelola lomba)
export default function ManageCompetitionsPage() {
  const { user, ready } = useAuth();
  const organizer = isOrganizer(user);
  const userId = user?.id;

  const [status, setStatus] = useState("loading");
  const [errorMessage, setErrorMessage] = useState("");
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [editing, setEditing] = useState(null); // null | {} (baru) | objek lomba
  const [actionMessage, setActionMessage] = useState("");

  const load = useCallback(() => {
    if (!userId) return Promise.resolve();
    return competitionsApi
      .getAll({ includeExpired: true, limit: 100 })
      .then((res) => {
        setItems(unwrapList(res).data.filter((c) => c.createdById === userId));
        setStatus("loaded");
      })
      .catch((err) => {
        setErrorMessage(err?.message || "Gagal memuat lomba.");
        setStatus("error");
      });
  }, [userId]);

  useEffect(() => {
    if (!ready || !organizer) return;
    load();
    competitionsApi
      .getCategories()
      .then((res) =>
        setCategories(
          (res?.categories || []).map((c) => c.name).filter((n) => n !== "Semua")
        )
      )
      .catch(() => {});
  }, [ready, organizer, load]);

  const handleDelete = async (comp) => {
    if (!window.confirm(`Hapus lomba "${comp.title}"? Tindakan ini tidak bisa dibatalkan.`)) {
      return;
    }
    setActionMessage("");
    try {
      await competitionsApi.remove(comp.id);
      setItems((prev) => prev.filter((c) => c.id !== comp.id));
      setActionMessage(`✓ Lomba "${comp.title}" berhasil dihapus.`);
    } catch (err) {
      setActionMessage(err?.message || "Gagal menghapus lomba.");
    }
  };

  return (
    <div className="min-h-screen w-full max-w-full bg-[#F8F9FA] text-[#0C0C20] font-sans flex flex-col">
      <Navbar active="competition" />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-sm font-bold uppercase">
          <Link href="/competition" className="text-[#6B7280] hover:text-[#D89201]">
            Lomba
          </Link>
          <ChevronRight className="w-4 h-4 text-[#6B7280]" />
          <span className="text-[#D89201]">Kelola Lomba</span>
          <ChevronRight className="w-4 h-4 text-[#D89201]" />
        </nav>

        {ready && !organizer ? (
          <div className="mt-8 text-center py-16 bg-white rounded-2xl border border-[#E5E7EB] shadow-sm">
            <span className="text-4xl mb-4 block">🏛️</span>
            <h1 className="text-lg font-bold mb-2">Khusus Pengurus Organisasi</h1>
            <p className="text-sm text-[#6B7280] mb-6">
              Hanya akun dengan role <code>organizer</code> (BEM/Himpunan) yang bisa
              mempublikasikan dan mengelola lomba.
            </p>
            <Link
              href="/competition"
              className="bg-[#D89201] hover:bg-[#FEC008] text-[#0C0C20] font-bold py-2.5 px-6 rounded-full text-sm transition-colors"
            >
              Kembali ke Daftar Lomba
            </Link>
          </div>
        ) : (
          <>
            <section className="mt-6 bg-[#0C0C20] rounded-[28px] p-6 sm:p-8 text-white relative overflow-clip shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-5">
              <div className="absolute -top-20 -right-20 w-80 h-80 bg-[#D89201]/10 rounded-full blur-3xl pointer-events-none" />
              <div className="relative z-10">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/10 text-[#FEDC8A] text-[11px] font-semibold tracking-wide mb-3">
                  🏛️ PANEL ORGANIZER
                </div>
                <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold tracking-tight leading-snug">
                  KELOLA LOMBA YANG KAMU PUBLIKASIKAN →
                </h1>
                <p className="text-gray-300 text-xs sm:text-sm leading-relaxed max-w-xl mt-2">
                  Lomba yang sudah selesai atau sudah memiliki tim terbentuk tidak bisa
                  dihapus karena menjadi riwayat Rapor Kolaborasi mahasiswa.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditing({})}
                className="relative z-10 inline-flex items-center justify-center gap-2 bg-[#D89201] hover:bg-[#FEC008] text-[#0C0C20] font-bold text-sm px-5 py-3 rounded-full transition-colors cursor-pointer shrink-0"
              >
                <Plus className="w-4 h-4" /> Tambah Lomba
              </button>
            </section>

            {actionMessage && (
              <div className="mt-5 rounded-2xl border border-[#D89201]/40 bg-[#FFFBEB] px-4 py-3 text-xs font-semibold">
                {actionMessage}
              </div>
            )}

            <div className="mt-6 space-y-4">
              {status === "loading" &&
                Array.from({ length: 2 }).map((_, i) => (
                  <div key={i} className="h-24 rounded-[24px] bg-white border border-gray-100 animate-pulse" />
                ))}

              {status === "error" && (
                <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-600 text-sm">
                  ⚠️ {errorMessage}
                </div>
              )}

              {status === "loaded" && items.length === 0 && (
                <div className="text-center py-14 bg-white rounded-2xl border border-[#E5E7EB] shadow-sm">
                  <p className="text-sm font-bold text-gray-700">
                    Kamu belum mempublikasikan lomba.
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    Klik &ldquo;Tambah Lomba&rdquo; untuk membuat lomba pertama.
                  </p>
                </div>
              )}

              {status === "loaded" &&
                items.map((comp) => (
                  <article
                    key={comp.id}
                    className="bg-white rounded-[24px] p-5 sm:p-6 border border-gray-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <span className="rounded-full border border-[#E5E7EB] bg-[#F3F4F6] px-3 py-1 text-[11px] font-medium">
                          {comp.category}
                        </span>
                        <span
                          className={`rounded-full border px-3 py-1 text-[11px] font-bold ${
                            comp.isExpired
                              ? "border-gray-200 bg-gray-100 text-gray-500"
                              : comp.isUrgent
                              ? "border-[#DC2626] bg-[#FEE2E2] text-[#DC2626]"
                              : "border-amber-200 bg-amber-50 text-amber-700"
                          }`}
                        >
                          {getCountdownLabel(comp)}
                        </span>
                        <span className="text-[11px] text-gray-400">
                          Deadline {formatDate(comp.deadline)}
                        </span>
                      </div>
                      <Link
                        href={`/competition/${comp.id}`}
                        className="text-base font-bold hover:text-[#D89201] transition-colors"
                      >
                        {comp.title}
                      </Link>
                      <p className="text-xs text-gray-500 mt-1">
                        {comp.organizer} • Tingkat {comp.level} • Tim {comp.teamSizeMin}–
                        {comp.teamSizeMax} orang
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setEditing(comp)}
                        disabled={comp.isExpired}
                        title={comp.isExpired ? "Lomba yang sudah selesai tidak bisa diubah" : "Ubah lomba"}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold border border-gray-200 hover:bg-gray-50 transition cursor-pointer disabled:opacity-40"
                      >
                        <Pencil className="w-3.5 h-3.5" /> Ubah
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(comp)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-red-600 border border-red-200 hover:bg-red-50 transition cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Hapus
                      </button>
                    </div>
                  </article>
                ))}
            </div>
          </>
        )}
      </main>

      {editing && (
        <CompetitionFormModal
          initial={editing.id ? editing : null}
          categories={categories}
          onClose={() => setEditing(null)}
          onSaved={(saved) => {
            setActionMessage(
              `✓ Lomba "${saved?.title || ""}" berhasil ${editing.id ? "diperbarui" : "dipublikasikan"}.`
            );
            load();
          }}
        />
      )}

      <footer className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 text-xs text-gray-400 text-center sm:text-left border-t border-gray-200/50 mt-12">
        © 2026 SobatPodium. Platform Agregator Kompetisi Mahasiswa Indonesia
      </footer>
    </div>
  );
}
