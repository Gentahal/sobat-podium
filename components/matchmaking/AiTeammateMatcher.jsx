"use client";

import { useId, useRef, useState } from "react";
import Link from "next/link";
import {
  Sparkles,
  Send,
  UserPlus,
  ArrowUpRight,
  Check,
  RotateCcw,
  Timer,
  Quote,
  Info,
} from "lucide-react";
import { aiApi, formatRating } from "@/lib/api";

const MIN_LENGTH = 10;
const MAX_LENGTH = 500;

const EXAMPLE_PROMPTS = [
  "Aku butuh anak backend yang paham Node.js buat lomba hackathon fintech",
  "Cari UI/UX designer yang jago Figma untuk lomba desain aplikasi kesehatan",
  "Butuh hustler yang jago pitching dan bikin business plan untuk lomba startup",
];

const FALLBACK_AVATAR =
  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80";

function scoreTone(score) {
  if (score >= 80) return { bar: "bg-emerald-500", text: "text-emerald-700", chip: "bg-emerald-50 border-emerald-200" };
  if (score >= 60) return { bar: "bg-[#D89201]", text: "text-[#8A5D00]", chip: "bg-amber-50 border-amber-200" };
  return { bar: "bg-gray-400", text: "text-gray-600", chip: "bg-gray-50 border-gray-200" };
}

/**
 * AI Teammate Matcher (US-05.1)
 * Pengguna menulis kebutuhan tim dalam bahasa natural → AI (Groq) memilih
 * 3–5 kandidat terbaik dari direktori + alasan kecocokan konkret.
 *
 * Props:
 * - invitedIds: { [userId]: true } kandidat yang sudah diundang
 * - onInvite(candidate, { role, note }): buka modal undangan formal
 */
export default function AiTeammateMatcher({ invitedIds = {}, onInvite }) {
  const inputId = useId();
  const hintId = useId();
  const textareaRef = useRef(null);

  const [query, setQuery] = useState("");
  const [openOnly, setOpenOnly] = useState(true);
  const [status, setStatus] = useState("idle"); // idle | loading | loaded | error
  const [error, setError] = useState("");
  const [validation, setValidation] = useState("");
  const [result, setResult] = useState(null);
  const [elapsed, setElapsed] = useState(null);
  const [lastQuery, setLastQuery] = useState("");

  const trimmed = query.trim();

  const runMatch = async (text = trimmed) => {
    if (text.length < MIN_LENGTH) {
      setValidation(`Ceritakan kebutuhan timmu minimal ${MIN_LENGTH} karakter.`);
      textareaRef.current?.focus();
      return;
    }
    setValidation("");
    setError("");
    setStatus("loading");
    setLastQuery(text);
    const startedAt = performance.now();
    try {
      const res = await aiApi.matchTeammates({ query: text, openOnly });
      setResult(res);
      setElapsed((performance.now() - startedAt) / 1000);
      setStatus("loaded");
    } catch (err) {
      setError(err?.message || "AI Matcher gagal memproses permintaan.");
      setStatus("error");
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    runMatch();
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      runMatch();
    }
  };

  const applyExample = (text) => {
    setQuery(text);
    setValidation("");
    textareaRef.current?.focus();
  };

  const reset = () => {
    setQuery("");
    setResult(null);
    setStatus("idle");
    setError("");
    setValidation("");
    setElapsed(null);
    textareaRef.current?.focus();
  };

  return (
    <section
      aria-labelledby={`${inputId}-title`}
      className="bg-white rounded-[28px] border border-gray-100 shadow-sm overflow-hidden"
    >
      {/* Header + form */}
      <div className="p-6 sm:p-7 bg-linear-to-br from-[#FFF8E6] via-white to-white border-b border-gray-100">
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <span className="inline-flex items-center gap-1.5 bg-[#0C0C20] text-white text-[10px] font-bold px-3 py-1.5 rounded-full">
            <Sparkles className="w-3 h-3 text-[#FEC008]" aria-hidden="true" /> Podium AI
          </span>
          <span className="text-[10px] font-semibold text-[#8A5D00] bg-[#FEDC8A]/60 border border-amber-200 px-2.5 py-1 rounded-full">
            Beta
          </span>
        </div>

        <h3 id={`${inputId}-title`} className="text-lg sm:text-xl font-extrabold text-[#0C0C20] leading-snug">
          AI Teammate Matcher
        </h3>
        <p className="text-xs text-gray-500 mt-1 mb-4 leading-relaxed max-w-xl">
          Ceritakan rekan seperti apa yang kamu butuhkan. AI akan memilih 3–5 kandidat terbaik
          dari direktori lengkap dengan <strong className="text-[#0C0C20]">alasan kecocokannya</strong>,
          jadi kamu punya alasan konkret saat mengirim undangan.
        </p>

        <form onSubmit={handleSubmit} noValidate>
          <label htmlFor={inputId} className="sr-only">
            Kebutuhan rekan tim
          </label>
          <div
            className={`relative bg-white border rounded-2xl transition-all shadow-2xs focus-within:border-[#0C0C20] ${
              validation ? "border-red-300" : "border-gray-200"
            }`}
          >
            <textarea
              id={inputId}
              ref={textareaRef}
              rows={3}
              maxLength={MAX_LENGTH}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                if (validation) setValidation("");
              }}
              onKeyDown={handleKeyDown}
              aria-describedby={hintId}
              aria-invalid={Boolean(validation)}
              placeholder='Contoh: "Aku butuh anak backend yang paham Node.js buat lomba hackathon fintech"'
              className="w-full resize-none bg-transparent text-sm text-[#0C0C20] placeholder:text-gray-400 px-4 pt-3 pb-10 rounded-2xl focus:outline-none"
            />
            <div className="absolute bottom-2.5 left-4 right-3 flex items-center justify-between gap-2">
              <span className="text-[10px] text-gray-400">
                {query.length}/{MAX_LENGTH} · Ctrl/⌘ + Enter
              </span>
              <button
                type="submit"
                disabled={status === "loading"}
                className="inline-flex items-center gap-1.5 bg-[#D89201] hover:bg-[#FEC008] disabled:opacity-60 text-[#0C0C20] font-bold text-xs px-4 py-2 rounded-full transition-colors cursor-pointer disabled:cursor-wait shadow-2xs"
              >
                {status === "loading" ? (
                  <>
                    <span className="w-3.5 h-3.5 border-2 border-[#0C0C20]/30 border-t-[#0C0C20] rounded-full animate-spin" aria-hidden="true" />
                    Mencocokkan…
                  </>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" aria-hidden="true" /> Cari dengan AI
                  </>
                )}
              </button>
            </div>
          </div>
          <p id={hintId} className={`text-[11px] mt-1.5 ${validation ? "text-red-500" : "text-gray-400"}`}>
            {validation || "Sebutkan skill, peran, dan jenis lomba agar hasilnya lebih akurat."}
          </p>

          <div className="flex flex-wrap items-center gap-2 mt-3">
            <button
              type="button"
              onClick={() => setOpenOnly((v) => !v)}
              aria-pressed={openOnly}
              className={`inline-flex items-center gap-1.5 text-[11px] font-semibold px-3 py-1.5 rounded-full border transition-all cursor-pointer ${
                openOnly
                  ? "bg-[#0C0C20] text-white border-[#0C0C20]"
                  : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50"
              }`}
            >
              {openOnly && <Check className="w-3 h-3" aria-hidden="true" />}
              Hanya Open to Collaborate
            </button>
            <span className="text-[11px] text-gray-400 hidden sm:inline">Coba:</span>
            {EXAMPLE_PROMPTS.map((text) => (
              <button
                key={text}
                type="button"
                onClick={() => applyExample(text)}
                className="text-[11px] text-gray-600 bg-gray-50 hover:bg-[#FEDC8A]/60 border border-gray-200 hover:border-amber-200 px-3 py-1.5 rounded-full transition-colors cursor-pointer max-w-full truncate"
                title={text}
              >
                {text.length > 42 ? `${text.slice(0, 42)}…` : text}
              </button>
            ))}
          </div>
        </form>
      </div>

      {/* Hasil */}
      <div className="p-6 sm:p-7" aria-live="polite" aria-busy={status === "loading"}>
        {status === "idle" && (
          <div className="text-center py-6">
            <div className="w-12 h-12 mx-auto rounded-full bg-[#FEDC8A]/60 flex items-center justify-center mb-3">
              <Sparkles className="w-5 h-5 text-[#D89201]" aria-hidden="true" />
            </div>
            <p className="text-xs text-gray-500 max-w-sm mx-auto leading-relaxed">
              Rekomendasi AI akan muncul di sini. Kamu tetap bisa memakai filter manual pada direktori di bawah.
            </p>
          </div>
        )}

        {status === "loading" && (
          <div>
            <p className="text-xs font-semibold text-gray-500 mb-4 flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-[#D89201] animate-pulse" aria-hidden="true" />
              Podium AI sedang membaca profil mahasiswa…
            </p>
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="rounded-2xl border border-gray-100 p-4 animate-pulse">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-full bg-gray-200" />
                    <div className="flex-1 space-y-2">
                      <div className="h-3 bg-gray-200 rounded w-1/3" />
                      <div className="h-2.5 bg-gray-100 rounded w-1/2" />
                    </div>
                  </div>
                  <div className="h-12 bg-amber-50 rounded-xl" />
                </div>
              ))}
            </div>
          </div>
        )}

        {status === "error" && (
          <div role="alert" className="rounded-2xl border border-red-100 bg-red-50/50 p-6 text-center">
            <p className="text-sm font-bold text-red-600">{error}</p>
            <button
              type="button"
              onClick={() => runMatch(lastQuery || trimmed)}
              className="mt-3 inline-flex items-center gap-1.5 bg-[#D89201] hover:bg-[#FEC008] text-[#0C0C20] font-bold text-xs px-4 py-2 rounded-full cursor-pointer transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" /> Coba Lagi
            </button>
          </div>
        )}

        {status === "loaded" && result && (
          <div>
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-4">
              <div>
                <h4 className="text-sm font-extrabold text-[#0C0C20]">
                  {result.matches.length > 0
                    ? `${result.matches.length} Kandidat Paling Cocok`
                    : "Belum Ada Kandidat yang Sesuai"}
                </h4>
                {result.matches.length > 0 && result.summary && (
                  <p className="text-[11px] text-gray-500 mt-0.5 leading-relaxed">{result.summary}</p>
                )}
                {result.usedOpenFallback && result.matches.length > 0 && (
                  <p className="text-[11px] text-[#8A5D00] bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1 mt-1.5 inline-block">
                    Kandidat <strong>Open to Collaborate</strong> yang sesuai masih terbatas, sehingga hasil turut menyertakan profil lain yang relevan.
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {typeof elapsed === "number" && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-100 px-2.5 py-1 rounded-full">
                    <Timer className="w-3 h-3" aria-hidden="true" /> {elapsed.toFixed(1)} detik
                  </span>
                )}
                <button
                  type="button"
                  onClick={reset}
                  className="text-[11px] font-semibold text-gray-500 hover:text-[#0C0C20] underline-offset-2 hover:underline cursor-pointer"
                >
                  Reset
                </button>
              </div>
            </div>

            {result.matches.length === 0 && (
              <div className="rounded-2xl border border-amber-200 bg-[#FFFBEB] p-4 mb-5">
                <div className="flex items-start gap-2.5">
                  <Info className="w-4 h-4 text-[#D89201] shrink-0 mt-0.5" aria-hidden="true" />
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-[#0C0C20]">
                      {result.noMatchReason || result.summary || "Belum ada mahasiswa di direktori yang memenuhi kriteria tersebut."}
                    </p>
                    <p className="text-[11px] text-gray-600 leading-relaxed">
                      Saat ini terdapat {result.totalCandidates} mahasiswa lain di direktori (profilmu sendiri tidak ditampilkan). Coba ubah kata kunci peran/skill atau cek kembali nanti saat lebih banyak mahasiswa bergabung.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {result.matches.length > 0 && (
              <ol className="space-y-3">
                {result.matches.map((match, index) => (
                  <MatchCandidateItem
                    key={match.candidate.id}
                    match={match}
                    index={index}
                    isAlternative={false}
                    invited={Boolean(invitedIds[match.candidate.id])}
                    onInvite={onInvite}
                  />
                ))}
              </ol>
            )}

            {result.matches.length === 0 && Array.isArray(result.alternatives) && result.alternatives.length > 0 && (
              <div>
                <h5 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2.5">
                  Alternatif Terdekat (Belum Sepenuhnya Sesuai)
                </h5>
                <ol className="space-y-3">
                  {result.alternatives.map((match, index) => (
                    <MatchCandidateItem
                      key={match.candidate.id}
                      match={match}
                      index={index}
                      isAlternative
                      invited={Boolean(invitedIds[match.candidate.id])}
                      onInvite={onInvite}
                    />
                  ))}
                </ol>
              </div>
            )}

            <p className="text-[10px] text-gray-400 mt-4 leading-relaxed">
              Rekomendasi dibuat oleh AI dari data profil publik ({result.poolSize} dari {result.totalCandidates} mahasiswa dianalisis).
              Tetap cek profil &amp; Rapor Kolaborasi sebelum mengundang.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

function MatchCandidateItem({ match, index, isAlternative, invited, onInvite }) {
  const { candidate } = match;
  const tone = scoreTone(match.matchScore);
  const isOpen = Boolean(candidate.openToCollaborate);
  const firstName = (candidate.name || "").split(" ")[0];

  return (
    <li>
      <article className="rounded-2xl border border-gray-100 hover:border-gray-200 p-4 transition-all">
        <div className="flex items-start gap-3">
          <div className="relative shrink-0">
            <div className="w-11 h-11 rounded-full overflow-hidden bg-amber-100">
              <img
                src={candidate.avatarUrl || FALLBACK_AVATAR}
                alt={candidate.name}
                className="w-full h-full object-cover"
              />
            </div>
            {isOpen && (
              <span
                className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-[#10B981] ring-2 ring-white animate-pulse"
                aria-label="Open to Collaborate"
              />
            )}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <Link
                  href={`/profil/${candidate.id}`}
                  className="text-sm font-bold text-[#0C0C20] hover:text-[#D89201] transition-colors"
                >
                  <span className="text-gray-400 font-semibold mr-1">#{index + 1}</span>
                  {candidate.name}
                </Link>
                <div className="text-[11px] text-gray-500 truncate">
                  {candidate.major || "-"} • {candidate.faculty || "-"}
                  <span className="text-amber-500 font-bold ml-1">
                    ★ {formatRating(candidate.reputationScore)}
                  </span>
                </div>
              </div>
              <div
                className={`flex items-center gap-2 border rounded-full pl-2.5 pr-1 py-1 ${tone.chip}`}
                title="Skor kecocokan dari AI"
              >
                <span className={`text-[10px] font-bold ${tone.text}`}>
                  {isAlternative ? "Alternatif" : "Cocok"}
                </span>
                <div className="w-14 h-1.5 bg-white rounded-full overflow-hidden" aria-hidden="true">
                  <div className={`h-full ${tone.bar}`} style={{ width: `${match.matchScore}%` }} />
                </div>
                <span className={`text-[11px] font-extrabold ${tone.text} bg-white rounded-full px-1.5`}>
                  {match.matchScore}%
                </span>
              </div>
            </div>

            <div
              className={`mt-3 rounded-xl p-3 border ${
                isAlternative
                  ? "bg-gray-50 border-gray-200/80"
                  : "bg-[#FFF8E6] border-amber-100"
              }`}
            >
              <div
                className={`flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider mb-1 ${
                  isAlternative ? "text-gray-500" : "text-[#8A5D00]"
                }`}
              >
                <Quote className="w-3 h-3" aria-hidden="true" />
                {isAlternative ? "Catatan AI (Alternatif)" : `Kenapa ${firstName} cocok?`}
              </div>
              <p className="text-xs text-[#0C0C20] leading-relaxed">{match.reason}</p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 mt-3">
              {match.suggestedRole && (
                <span className="bg-[#0C0C20] text-white text-[10px] font-bold px-2.5 py-1 rounded-full">
                  {match.suggestedRole}
                </span>
              )}
              {match.highlights.map((h) => (
                <span
                  key={h}
                  className="bg-[#FEDC8A] text-[#0C0C20] text-[10px] font-bold px-2.5 py-1 rounded-full border border-amber-200/50"
                >
                  {h}
                </span>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row gap-2 mt-3">
              <button
                type="button"
                disabled={!isOpen || invited}
                onClick={() =>
                  onInvite?.(candidate, {
                    role: match.suggestedRole,
                    note: match.inviteNote,
                  })
                }
                className={`flex-1 font-bold text-xs py-2.5 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 disabled:cursor-default ${
                  invited
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                    : isOpen
                    ? isAlternative
                      ? "bg-white hover:bg-gray-50 text-[#0C0C20] border border-gray-300"
                      : "bg-[#D89201] hover:bg-[#FEC008] text-[#0C0C20] shadow-2xs"
                    : "bg-gray-100 text-gray-400"
                }`}
              >
                <UserPlus className="w-3.5 h-3.5" aria-hidden="true" />
                {invited
                  ? "Undangan Terkirim ✓"
                  : isOpen
                  ? `Undang ${firstName} ke Tim`
                  : "Sedang Tidak Tersedia"}
              </button>
              <Link
                href={`/profil/${candidate.id}`}
                className="sm:w-auto inline-flex items-center justify-center gap-1 text-xs font-semibold text-[#0C0C20] border border-gray-200 hover:bg-gray-50 px-4 py-2.5 rounded-xl transition-colors"
              >
                Lihat Profil <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </article>
    </li>
  );
}
