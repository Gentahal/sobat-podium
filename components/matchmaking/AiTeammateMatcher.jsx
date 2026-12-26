"use client";

import { useState } from "react";
import {
  Sparkles,
  Send,
  Check,
  RotateCcw,
  Timer,
  Info,
} from "lucide-react";
import KandidatAiCard from "@/components/matchmaking/KandidatAiCard";
import { aiApi } from "@/lib/api";

const INPUT_ID = "ai-kebutuhan";
const HINT_ID = "ai-petunjuk";
const MIN_LENGTH = 10;
const MAX_LENGTH = 500;

const EXAMPLE_PROMPTS = [
  "Aku butuh anak backend yang paham Node.js buat lomba hackathon fintech",
  "Cari UI/UX designer yang jago Figma untuk lomba desain aplikasi kesehatan",
  "Butuh hustler yang jago pitching dan bikin business plan untuk lomba startup",
];

function fokusKeInput() {
  document.getElementById(INPUT_ID)?.focus();
}

export default function AiTeammateMatcher({ invitedIds = {}, onInvite }) {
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
      fokusKeInput();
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
    fokusKeInput();
  };

  const reset = () => {
    setQuery("");
    setResult(null);
    setStatus("idle");
    setError("");
    setValidation("");
    setElapsed(null);
    fokusKeInput();
  };

  return (
    <section
      aria-labelledby={`${INPUT_ID}-title`}
      className="bg-white rounded-[28px] border border-gray-100 shadow-sm overflow-hidden"
    >
      {/* Header + form */}
      <div className="p-6 sm:p-7 bg-linear-to-br from-[#FFF8E6] via-white to-white border-b border-gray-100">
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <span className="inline-flex items-center gap-1.5 bg-dark text-white text-[10px] font-bold px-3 py-1.5 rounded-full">
            <Sparkles className="w-3 h-3 text-amber" aria-hidden="true" /> Podium AI
          </span>
          <span className="text-[10px] font-semibold text-[#8A5D00] bg-navajo/60 border border-amber-200 px-2.5 py-1 rounded-full">
            Beta
          </span>
        </div>

        <h3 id={`${INPUT_ID}-title`} className="text-lg sm:text-xl font-extrabold text-dark leading-snug">
          AI Teammate Matcher
        </h3>
        <p className="text-xs text-gray-500 mt-1 mb-4 leading-relaxed max-w-xl">
          Ceritakan rekan seperti apa yang kamu butuhkan. AI akan memilih 3–5 kandidat terbaik
          dari direktori lengkap dengan <strong className="text-dark">alasan kecocokannya</strong>,
          jadi kamu punya alasan konkret saat mengirim undangan.
        </p>

        <form onSubmit={handleSubmit} noValidate>
          <label htmlFor={INPUT_ID} className="sr-only">
            Kebutuhan rekan tim
          </label>
          <div
            className={`relative bg-white border rounded-2xl transition-all shadow-2xs focus-within:border-dark ${
              validation ? "border-red-300" : "border-gray-200"
            }`}
          >
            <textarea
              id={INPUT_ID}
              rows={3}
              maxLength={MAX_LENGTH}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                if (validation) setValidation("");
              }}
              onKeyDown={handleKeyDown}
              aria-describedby={HINT_ID}
              aria-invalid={Boolean(validation)}
              placeholder='Contoh: "Aku butuh anak backend yang paham Node.js buat lomba hackathon fintech"'
              className="w-full resize-none bg-transparent text-sm text-dark placeholder:text-gray-400 px-4 pt-3 pb-10 rounded-2xl focus:outline-none"
            />
            <div className="absolute bottom-2.5 left-4 right-3 flex items-center justify-between gap-2">
              <span className="text-[10px] text-gray-400">
                {query.length}/{MAX_LENGTH} · Ctrl/⌘ + Enter
              </span>
              <button
                type="submit"
                disabled={status === "loading"}
                className="inline-flex items-center gap-1.5 bg-goldenrod hover:bg-amber disabled:opacity-60 text-dark font-bold text-xs px-4 py-2 rounded-full transition-colors cursor-pointer disabled:cursor-wait shadow-2xs"
              >
                {status === "loading" ? (
                  <>
                    <span className="w-3.5 h-3.5 border-2 border-dark/30 border-t-dark rounded-full animate-spin" aria-hidden="true" />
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
          <p id={HINT_ID} className={`text-[11px] mt-1.5 ${validation ? "text-red-500" : "text-gray-400"}`}>
            {validation || "Sebutkan skill, peran, dan jenis lomba agar hasilnya lebih akurat."}
          </p>

          <div className="flex flex-wrap items-center gap-2 mt-3">
            <button
              type="button"
              onClick={() => setOpenOnly((v) => !v)}
              aria-pressed={openOnly}
              className={`inline-flex items-center gap-1.5 text-[11px] font-semibold px-3 py-1.5 rounded-full border transition-all cursor-pointer ${
                openOnly
                  ? "bg-dark text-white border-dark"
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
                className="text-[11px] text-gray-600 bg-gray-50 hover:bg-navajo/60 border border-gray-200 hover:border-amber-200 px-3 py-1.5 rounded-full transition-colors cursor-pointer max-w-full truncate"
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
            <div className="w-12 h-12 mx-auto rounded-full bg-navajo/60 flex items-center justify-center mb-3">
              <Sparkles className="w-5 h-5 text-goldenrod" aria-hidden="true" />
            </div>
            <p className="text-xs text-gray-500 max-w-sm mx-auto leading-relaxed">
              Rekomendasi AI akan muncul di sini. Kamu tetap bisa memakai filter manual pada direktori di bawah.
            </p>
          </div>
        )}

        {status === "loading" && (
          <div>
            <p className="text-xs font-semibold text-gray-500 mb-4 flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-goldenrod animate-pulse" aria-hidden="true" />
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
              className="mt-3 inline-flex items-center gap-1.5 bg-goldenrod hover:bg-amber text-dark font-bold text-xs px-4 py-2 rounded-full cursor-pointer transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" /> Coba Lagi
            </button>
          </div>
        )}

        {status === "loaded" && result && (
          <div>
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-4">
              <div>
                <h4 className="text-sm font-extrabold text-dark">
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
                  className="text-[11px] font-semibold text-gray-500 hover:text-dark underline-offset-2 hover:underline cursor-pointer"
                >
                  Reset
                </button>
              </div>
            </div>

            {result.matches.length === 0 && (
              <div className="rounded-2xl border border-amber-200 bg-[#FFFBEB] p-4 mb-5">
                <div className="flex items-start gap-2.5">
                  <Info className="w-4 h-4 text-goldenrod shrink-0 mt-0.5" aria-hidden="true" />
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-dark">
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
                  <KandidatAiCard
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
                    <KandidatAiCard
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
