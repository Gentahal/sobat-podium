"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import localFont from "next/font/local";

const font = localFont({
  src: [
    { path: "../../../public/assets/sobatpodium/font-1.ttf", weight: "400" },
    { path: "../../../public/assets/sobatpodium/font-2.ttf", weight: "500" },
    { path: "../../../public/assets/sobatpodium/font-3.ttf", weight: "600" },
    { path: "../../../public/assets/sobatpodium/font-4.ttf", weight: "700" },
  ],
  display: "swap",
});

const ASSET = "/assets/sobatpodium/";
const STORAGE_KEY = "sobatpodium-profile-v1";

const darkInput =
  "w-full rounded-xl border border-white/10 bg-[#16152F] px-3 py-2 text-sm text-white outline-none focus:border-[#D89201]";

const initial = {
  name: "Daniartha Wiku",
  nim: "103022400119",
  study: "Rekayasa Perangkat Lunak (RPL) - FIF",
  semester: "5",
  role: "Hipster (Lead UI/UX)",
  photo: "",
  bio: "Fokus pada Product Interface, Design System skalabel, dan riset pengguna berbasis empati. Berpengalaman 3x Juara Gemastik UX Design & Hackathon Compfest. Mencari hacker ML/AI untuk Lomba UI/UX Internasional 2024.",
  skills: [
    "UI/UX Design",
    "React.js",
    "Figma Layout",
    "Design System",
    "User Research",
    "User Persona",
    "AI Studio",
    "Wireframing",
    "Usability Test",
    "Adobe XD",
    "Sketch",
    "Empathic",
    "Design Thinking",
    "UCD",
    "UX Writing",
  ],
  links: [
    "https://github.com/dimas-pratama",
    "https://behance.net/dimaspratama",
    "https://linkedin.com/in/dimaspratama",
  ],
  editedLinks: [],
};

const roles = [
  ["🎨", "Hipster (Lead UI/UX)", "Desain, Interaksi, User Research"],
  ["💻", "Hacker (Teknis)", "Frontend, Backend, AI / Data Science"],
  ["📊", "Hustler (Bisnis & Pitch)", "Pitching, Business Model, Finance"],
];

function subscribe(callback) {
  window.addEventListener(STORAGE_KEY, callback);
  window.addEventListener("storage", callback);

  return () => {
    window.removeEventListener(STORAGE_KEY, callback);
    window.removeEventListener("storage", callback);
  };
}

function readStorage() {
  try {
    return sessionStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function Icon({ file }) {
  return (
    <img
      src={ASSET + file}
      alt=""
      aria-hidden="true"
      className="block shrink-0"
    />
  );
}

function Card({ title, icon, trailing, children }) {
  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-lg font-semibold">
          {icon && <Icon file={icon} />}
          {title}
        </h2>
        {trailing}
      </div>
      {children}
    </section>
  );
}

export default function EditProfilePage() {
  const raw = useSyncExternalStore(subscribe, readStorage, () => null);
  let profile = initial;
  let revision = "initial";

  try {
    const record = JSON.parse(raw);
    const saved = record?.profile;

    if (
      record?.version === 1 &&
      typeof saved?.name === "string" &&
      Array.isArray(saved.skills) &&
      saved.skills.every((item) => typeof item === "string") &&
      Array.isArray(saved.links) &&
      saved.links.length === 3 &&
      saved.links.every(
        (item) => typeof item === "string" && /^https?:\/\//i.test(item)
      ) &&
      Array.isArray(saved.editedLinks)
    ) {
      profile = { ...initial, ...saved };
      revision = record.updatedAt;
    }
  } catch {
    // Gunakan data contoh jika penyimpanan tidak dapat dibaca.
  }

  return (
    <div
      className={
        font.className +
        " flex min-h-screen flex-col bg-[#F3F4F6] text-[#1A192E]"
      }
    >
      <EditForm key={revision} profile={profile} />

      <footer className="mt-auto border-t border-gray-200 bg-white px-6 py-6 text-xs text-gray-500">
        <div className="mx-auto max-w-7xl">
          © 2026 SobatPodium. Platform Agregator Kompetisi Mahasiswa Indonesia
        </div>
      </footer>
    </div>
  );
}

function EditForm({ profile }) {
  const router = useRouter();
  const fileInput = useRef(null);

  const [draft, setDraft] = useState(() => ({
    ...profile,
    skills: [...profile.skills],
    links: [...profile.links],
  }));

  const [skill, setSkill] = useState("");
  const [error, setError] = useState("");
  const [readingPhoto, setReadingPhoto] = useState(false);

  function update(key, value) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function addSkill() {
    const value = skill.trim();
    if (!value) return;

    if (
      draft.skills.some(
        (item) => item.toLowerCase() === value.toLowerCase()
      )
    ) {
      setError("Keahlian tersebut sudah ada.");
      return;
    }

    if (draft.skills.length >= 20) {
      setError("Maksimal 20 keahlian.");
      return;
    }

    update("skills", [...draft.skills, value]);
    setSkill("");
    setError("");
  }

  function uploadPhoto(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (
      !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
      file.size > 2 * 1024 * 1024
    ) {
      setError("Gunakan foto JPG, PNG, atau WebP maksimal 2 MB.");
      return;
    }

    setReadingPhoto(true);
    const reader = new FileReader();

    reader.onload = () => {
      update("photo", String(reader.result));
      setError("");
    };
    reader.onerror = () => setError("Foto gagal dibaca.");
    reader.onloadend = () => setReadingPhoto(false);
    reader.readAsDataURL(file);
  }

  function save(event) {
    event.preventDefault();

    if (!draft.name.trim() || !draft.study.trim() || !draft.nim.trim()) {
      setError("Nama, program studi, dan NIM wajib diisi.");
      return;
    }

    try {
      draft.links.forEach((value) => {
        if (!["https:", "http:"].includes(new URL(value).protocol)) {
          throw new Error("Tautan tidak valid");
        }
      });
    } catch {
      setError("Tautan portofolio harus menggunakan https:// atau http://.");
      return;
    }

    const changedLinks = draft.links.flatMap((value, index) =>
      value !== profile.links[index] ? [index] : []
    );

    const updated = {
      ...draft,
      name: draft.name.trim(),
      study: draft.study.trim(),
      subtitle: draft.study.trim() + " • Semester " + draft.semester,
      editedLinks: [
        ...new Set([...profile.editedLinks, ...changedLinks]),
      ],
      saved: true,
    };

    try {
      sessionStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          version: 1,
          updatedAt: Date.now(),
          profile: updated,
        })
      );
      window.dispatchEvent(new Event(STORAGE_KEY));
    } catch {
      setError(
        "Penyimpanan browser tidak tersedia atau penuh. Coba foto yang lebih kecil."
      );
      return;
    }

    router.push("/profil");
  }

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <nav
        aria-label="Breadcrumb"
        className="mb-8 flex flex-wrap items-center gap-3 text-sm font-semibold"
      >
        <Link
          href="/profil"
          className="flex items-center gap-2 text-gray-500"
        >
          PROFIL KAMU <Icon file="edit-1.svg" />
        </Link>
        <span className="flex items-center gap-2 text-[#D89201]">
          KUSTOMISASI PROFIL <Icon file="edit-2.svg" />
        </span>
      </nav>

      <form onSubmit={save} className="space-y-5">
        <div className="flex flex-col justify-between gap-4 pb-3 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              Kustomisasi Profil
            </h1>
            <p className="mt-2 text-sm text-gray-500">
              Optimalkan visibilitas Anda di hadapan 4.200+ kapten tim
              hackathon dan kompetisi nasional.
            </p>
          </div>

          <button
            type="submit"
            disabled={readingPhoto}
            className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full bg-[#D89201] px-6 py-3 text-sm font-semibold text-[#0C0C20] transition hover:bg-[#FEC008] disabled:opacity-50"
          >
            <Icon file="edit-3.svg" />
            {readingPhoto ? "Memuat Foto..." : "Simpan Perubahan"}
          </button>
        </div>

        {error && (
          <p
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
          >
            {error}
          </p>
        )}

        {/* Identitas */}
        <section className="rounded-3xl border border-[#2E2E44] bg-[#0C0C20] p-6 text-white shadow-md">
          <div className="flex flex-col gap-6 sm:flex-row">
            <div className="flex shrink-0 flex-col items-center gap-2">
              <div className="relative h-24 w-24 overflow-hidden rounded-full border-[3px] border-[#D89201]/50">
                <img
                  src={draft.photo || ASSET + "edit-0.png"}
                  alt="Foto profil"
                  className={
                    draft.photo
                      ? "h-full w-full object-cover"
                      : "absolute -top-[39.51%] left-0 h-[179.02%] w-full"
                  }
                />
              </div>

              <input
                ref={fileInput}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={uploadPhoto}
                className="hidden"
                aria-label="Pilih foto profil"
              />

              <button
                type="button"
                disabled={readingPhoto}
                onClick={() => fileInput.current?.click()}
                className="flex cursor-pointer items-center gap-1 rounded-full bg-[#2E2E44] px-3 py-1.5 text-xs"
              >
                <Icon file="edit-4.svg" />
                Ubah Foto
              </button>
            </div>

            <div className="min-w-0 flex-1 space-y-4">
              <label className="block">
                <span className="mb-1 block text-[10px] tracking-wide text-[#FEDC8A]">
                  NAMA LENGKAP & GELAR MAHASISWA
                </span>
                <input
                  required
                  maxLength={80}
                  autoComplete="name"
                  value={draft.name}
                  onChange={(event) => update("name", event.target.value)}
                  className={darkInput + " sm:max-w-[280px]"}
                />
              </label>

              <div className="grid gap-4 md:grid-cols-2">
                <label>
                  <span className="mb-1 block text-xs text-gray-400">
                    Program Studi & Fakultas
                  </span>
                  <input
                    required
                    maxLength={120}
                    value={draft.study}
                    onChange={(event) => update("study", event.target.value)}
                    className={darkInput}
                  />
                </label>

                <div>
                  <p className="mb-1 text-xs text-gray-400">
                    NIM / Semester Aktif
                  </p>
                  <div className="flex gap-2">
                    <input
                      aria-label="NIM"
                      required
                      pattern="[0-9]+"
                      maxLength={24}
                      inputMode="numeric"
                      value={draft.nim}
                      onChange={(event) => update("nim", event.target.value)}
                      className={darkInput + " min-w-0 flex-1"}
                    />
                    <select
                      aria-label="Semester aktif"
                      value={draft.semester}
                      onChange={(event) =>
                        update("semester", event.target.value)
                      }
                      className={darkInput + " max-w-[130px]"}
                    >
                      {Array.from({ length: 14 }, (_, index) => (
                        <option key={index} value={String(index + 1)}>
                          Semester {index + 1}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 border-t border-white/10 pt-5">
            <div className="mb-2 flex justify-between gap-3 text-[11px]">
              <label htmlFor="bio" className="text-[#FEDC8A]">
                BIO & PERSONA KOMPETISI (ELEVATOR PITCH)
              </label>
              <span className="shrink-0 text-gray-400">
                {draft.bio.length}/250 Karakter
              </span>
            </div>
            <textarea
              id="bio"
              rows={3}
              maxLength={250}
              value={draft.bio}
              onChange={(event) => update("bio", event.target.value)}
              className={darkInput + " min-h-[108px] resize-y leading-6"}
            />
          </div>
        </section>

        <div className="grid items-start gap-5 lg:grid-cols-3">
          {/* Peran */}
          <Card title="Peran Utama Tim" icon="edit-5.svg">
            <p className="mb-4 text-sm leading-5 text-gray-500">
              Pilih arketipe kompetisi Anda untuk memaksimalkan
              kecocokan algoritma Podia Match.
            </p>

            <fieldset className="space-y-3">
              <legend className="sr-only">Peran utama tim</legend>

              {roles.map(([emoji, name, description]) => (
                <label
                  key={name}
                  className={
                    "flex cursor-pointer items-center gap-3 rounded-xl border p-3 " +
                    (draft.role === name
                      ? "border-[#D89201] bg-[#FFFBF1]"
                      : "border-gray-200")
                  }
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gray-100">
                    {emoji}
                  </span>
                  <span className="flex-1">
                    <span className="block text-xs font-semibold">
                      {name}
                    </span>
                    <span className="mt-1 block text-[10px] text-gray-500">
                      {description}
                    </span>
                  </span>
                  <input
                    type="radio"
                    name="role"
                    checked={draft.role === name}
                    onChange={() => update("role", name)}
                    className="h-4 w-4 accent-[#D89201]"
                  />
                </label>
              ))}
            </fieldset>
          </Card>

          {/* Skill */}
          <Card
            title="Kelola Skill Tags"
            icon="edit-7.svg"
            trailing={
              <span className="rounded-full bg-gray-100 px-2 py-1 text-[10px]">
                {draft.skills.length} Keahlian Terpilih
              </span>
            }
          >
            <p className="text-sm leading-5 text-gray-500">
              Keahlian teknis & alat untuk disandingkan dengan kriteria tim.
            </p>

            <div className="my-4 flex items-center gap-2 rounded-xl border border-gray-200 bg-gray-100 p-3">
              <button
                type="button"
                onClick={addSkill}
                aria-label="Tambahkan keahlian"
                className="cursor-pointer p-1"
              >
                <Icon file="edit-8.svg" />
              </button>
              <input
                aria-label="Keahlian baru"
                value={skill}
                maxLength={40}
                onChange={(event) => setSkill(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    addSkill();
                  }
                }}
                placeholder="Tambah keahlian baru..."
                className="min-w-0 flex-1 bg-transparent text-xs outline-none focus:ring-2 focus:ring-[#D89201]"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {draft.skills.map((item) => (
                <span
                  key={item}
                  className="inline-flex items-center rounded-full border border-black/10 bg-[#FEDC8A] pl-3 text-[11px] font-semibold"
                >
                  {item}
                  <button
                    type="button"
                    aria-label={"Hapus " + item}
                    onClick={() =>
                      update(
                        "skills",
                        draft.skills.filter((value) => value !== item)
                      )
                    }
                    className="h-7 w-7 cursor-pointer rounded-full hover:bg-black/10"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </Card>

          {/* Portofolio */}
          <Card title="Tautan Portofolio Validasi" icon="edit-9.svg">
            <p className="mb-4 text-sm leading-5 text-gray-500">
              Tautan diverifikasi otomatis oleh sistem AI Podia untuk
              memastikan keaslian repositori karya mahasiswa.
            </p>

            <div className="space-y-3">
              {[
                ["GITHUB REPOSITORY", "edit-10.svg", "bg-[#24292F]"],
                ["BEHANCE PORTFOLIO", "edit-12.svg", "bg-[#053EFF]"],
                ["LINKEDIN PROFILE", "edit-13.svg", "bg-[#0A66C2]"],
              ].map(([label, icon, color], index) => (
                <div
                  key={label}
                  className="flex items-center gap-3 rounded-xl border border-gray-200 bg-gray-100 p-3"
                >
                  <span
                    className={
                      "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg " +
                      color
                    }
                  >
                    <Icon file={icon} />
                  </span>

                  <label className="min-w-0 flex-1">
                    <span className="block text-[9px] text-gray-500">
                      {label}
                    </span>
                    <input
                      type="url"
                      required
                      value={draft.links[index]}
                      onChange={(event) =>
                        update(
                          "links",
                          draft.links.map((value, i) =>
                            i === index ? event.target.value : value
                          )
                        )
                      }
                      className="mt-1 w-full rounded bg-transparent py-1 text-xs outline-none focus:ring-2 focus:ring-[#D89201]"
                    />
                    <span className="mt-1 flex items-center gap-1 text-[10px] text-emerald-600">
                      {profile.editedLinks.includes(index) ||
                      draft.links[index] !== profile.links[index] ? (
                        "Menunggu verifikasi"
                      ) : (
                        <>
                          <Icon file="edit-11.svg" />
                          Terverifikasi ✓
                        </>
                      )}
                    </span>
                  </label>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Statistik */}
        <Card
          title="Statistik & Bobot Profil"
          trailing={<span className="h-2 w-2 rounded-full bg-[#D89201]" />}
        >
          <div className="space-y-4 border-t border-gray-200 pt-4">
            {[
              ["edit-14.svg", "95%", "Kelengkapan Profil", "", "bg-[#F0E0BA]"],
              ["edit-16.svg", "24x", "Profil Dilihat Pekan Ini", "+18%", "bg-[#F8EBC3]"],
              ["edit-17.svg", "4.9★", "Skor Rapor Kolaborasi", "Tier 1", "bg-[#FFF3C4]"],
              ["edit-18.svg", "120", "Poin TAK / Portofolio", "Lolos Syarat", "bg-[#E9E5FF]"],
            ].map(([icon, value, label, note, color], index) => (
              <div
                key={label}
                className="flex items-center gap-4 rounded-xl border border-gray-200 bg-gray-100 p-4"
              >
                <span
                  className={
                    "flex h-12 w-12 shrink-0 items-center justify-center rounded-full " +
                    color
                  }
                >
                  <Icon file={icon} />
                </span>
                <div className="flex-1">
                  <p className="text-2xl font-bold">{value}</p>
                  <p className="text-xs text-gray-500">{label}</p>
                </div>
                <span className="text-xs font-semibold text-[#8B5B00]">
                  {index === 0 ? <Icon file="edit-15.svg" /> : note}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-6">
            <div className="mb-2 flex justify-between gap-2 text-[11px]">
              <span className="text-gray-500">
                Status Matchmaking Readiness
              </span>
              <span className="font-semibold text-[#8B5B00]">
                Sangat Siap
              </span>
            </div>
            <div
              role="progressbar"
              aria-label="Kesiapan matchmaking"
              aria-valuenow={95}
              aria-valuemin={0}
              aria-valuemax={100}
              className="h-2 rounded-full bg-gray-100"
            >
              <div className="h-full w-[95%] rounded-full bg-[#D89201]" />
            </div>
          </div>
        </Card>
      </form>
    </main>
  );
}