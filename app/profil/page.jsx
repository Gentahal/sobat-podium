"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import localFont from "next/font/local";
import Navbar from "@/components/layout/Navbar";

const font = localFont({
  src: [
    { path: "../../public/assets/sobatpodium/font-1.ttf", weight: "400" },
    { path: "../../public/assets/sobatpodium/font-2.ttf", weight: "500" },
    { path: "../../public/assets/sobatpodium/font-3.ttf", weight: "600" },
    { path: "../../public/assets/sobatpodium/font-4.ttf", weight: "700" },
  ],
  display: "swap",
});

const ASSET = "/assets/sobatpodium/";
const STORAGE_KEY = "sobatpodium-profile-v1";

const initial = {
  name: "Daniartha Wiku",
  nim: "103022400119",
  subtitle: "Desain Komunikasi Visual (DKV) • Semester 5",
  role: "Hipster (Lead UI/UX)",
  photo: "",
  bio: "Fokus pada Product Interface, Design System skalabel, dan riset pengguna berbasis empati. Berpengalaman 3x hackathon nasional tanpa pernah mangkir saat deadline sprint.",
  skills: [
    "UI/UX Design",
    "Figma Auto-Layout",
    "Design System",
    "Prototyping High-Fi",
    "User Research",
    "Frontend Basic (Tailwind)",
    "Usability Testing",
  ],
  links: [
    "https://github.com/daniartha",
    "https://behance.net/daniartha",
    "https://linkedin.com/in/daniartha",
  ],
  editedLinks: [],
  saved: false,
};

const history = [
  [
    "🥇",
    "Juara 1 UX Challenge GEMASTIK XVI",
    "2023",
    "Penyelenggara: Balai Pengembangan Talenta Indonesia (Puspresnas)",
    "Hipster UI",
    "NusantaraTech (3 Mahasiswa)",
  ],
  [
    "🥈",
    "Juara 2 Business Case Competition ITB",
    "2024",
    "The 15th National Case - SBM ITB",
    "Product Designer",
    "Equinox Consulting",
  ],
  [
    "🎖️",
    "Finalis Hackathon Compfest 16",
    "2024",
    "Fakultas Ilmu Komputer Universitas Indonesia",
    "UI/UX Designer",
    "CodePodium",
  ],
];

const reviews = [
  {
    name: "Sarah Nabila",
    photo: "profile-1.png",
    role: "Hustler • The 15th National Case ITB (Juara 2)",
    rating: "5.0",
    text: "Dani sangat bertanggung jawab menyelesaikan prototipe Figma H-2 sebelum submit. Nol drama, komunikasi super lancar, dan tanggap saat pitch deck butuh visualisasi data mendadak di malam hari.",
    tags: ["Tepat Waktu (+)", "Kualitas Tinggi (+)"],
    date: "Review H+3 Lomba",
  },
  {
    name: "Farhan Rizky",
    photo: "profile-2.png",
    role: "Hacker • Compfest 16 UI Hackathon",
    rating: "4.9",
    text: "Design system rapi sekali mempermudah slicing ke React/Tailwind. Auto layout konsisten, token warna jelas, gak perlu tebak-tebak margin. Sangat direkomendasikan untuk hackathon cepat!",
    tags: ["Inisiatif (+)", "Komunikatif (+)"],
    date: "Review H+1 Lomba",
  },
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

function Card({ title, icon, trailing, children, className = "" }) {
  return (
    <section
      className={
        "rounded-3xl border border-[#E5E7EB] bg-white p-5 shadow-sm sm:p-6 " +
        className
      }
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-lg font-semibold">
          {icon && (
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#FFDF94]">
              <Icon file={icon} />
            </span>
          )}
          {title}
        </h2>
        {trailing}
      </div>
      {children}
    </section>
  );
}

export default function ProfilePage() {
  const raw = useSyncExternalStore(subscribe, readStorage, () => null);
  let profile = initial;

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
    }
  } catch {
    // Gunakan data contoh jika penyimpanan tidak dapat dibaca.
  }

  const portfolios = [
    ["Bē", "Behance Case Studies", profile.links[1], "bg-[#1A192E]", 1],
    ["code", "GitHub Repository", profile.links[0], "bg-[#1A192E]", 0],
    ["in", "LinkedIn Profil Resmi", profile.links[2], "bg-[#0077B5]", 2],
    ["🏀", "Dribbble Shots", "https://dribbble.com/daniartha", "bg-[#EA4C89]", 3],
  ];

  return (
    <div
      className={
        font.className +
        " flex min-h-screen flex-col bg-[#F3F4F6] text-[#1A192E]"
      }
    >
      {/* Navbar yang sama dengan dashboard */}
      <div style={{ fontFamily: "var(--font-poppins), sans-serif" }}>
        <Navbar active="profil" />
      </div>

      <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <p className="mb-6 flex items-center gap-2 text-sm font-semibold text-[#D89201]">
          PROFIL KAMU <Icon file="profile-5.svg" />
        </p>

        <div className="grid items-start gap-5 md:grid-cols-2 xl:grid-cols-12">
          {/* Identitas */}
          <section className="rounded-3xl bg-[#2E2E44] p-6 text-white shadow-xl xl:col-span-5 xl:col-start-1 xl:row-start-1">
            <div className="mb-6 flex flex-wrap items-center gap-2 text-[11px] text-gray-300">
              <span className="rounded-full bg-white/15 px-3 py-1 text-[#FEDC8A]">
                VERIFIED
              </span>
              NIM: {profile.nim} • S1 Rekayasa Perangkat Lunak
            </div>

            <div className="flex items-center gap-4">
              <div className="relative shrink-0">
                <img
                  src={profile.photo || ASSET + "profile-3.png"}
                  alt={profile.name}
                  className="h-20 w-20 rounded-xl border border-[#D89201]/40 object-cover"
                />
                <span
                  aria-label="Tersedia untuk kolaborasi"
                  className="absolute -bottom-1 -right-1 h-5 w-5 rounded-full border-[3px] border-[#2E2E44] bg-emerald-500 ring-1 ring-emerald-500"
                />
              </div>

              <div>
                <h1 className="text-2xl font-bold leading-tight sm:text-[30px]">
                  {profile.name}
                </h1>
                <span className="mt-2 inline-flex items-center gap-2 rounded-full bg-[#D89201]/20 px-3 py-1 text-xs text-[#FEDC8A]">
                  <Icon file="profile-22.svg" />
                  {profile.role}
                </span>
                <p className="mt-2 text-xs text-gray-300">
                  {profile.subtitle}
                </p>
              </div>
            </div>

            <p className="my-6 text-sm leading-6 text-gray-300">
              {profile.bio}
            </p>

            <Link
              href="/profil/edit"
              className="flex w-full items-center justify-center rounded-full bg-[#D89201] px-6 py-3 text-sm font-semibold text-[#0C0C20] shadow-lg transition hover:bg-[#FEC008]"
            >
              Kustomisasi Profil
            </Link>
          </section>

          {/* Keahlian */}
          <Card
            title="Keahlian Unggulan"
            icon="profile-6.svg"
            className="xl:col-span-4 xl:col-start-6 xl:row-start-1"
            trailing={
              <span className="rounded-full border border-emerald-200 bg-emerald-100 px-2 py-1 text-[10px] text-emerald-700">
                96% Terverifikasi
              </span>
            }
          >
            <p className="text-xs leading-5 text-gray-500">
              Dinilai melalui peer-review tugas kompetisi riil dan validasi
              portofolio Figma link.
            </p>

            <div className="my-6 flex min-h-[150px] content-start flex-wrap gap-2">
              {profile.skills.map((skill, index) => (
                <span
                  key={skill}
                  className={
                    "inline-flex items-center gap-1.5 rounded-full border border-black/10 px-3 py-1.5 text-[11px] font-semibold " +
                    ([0, 1, 2, 5].includes(index)
                      ? "bg-[#FFDF94]"
                      : "bg-gray-100")
                  }
                >
                  {!profile.saved && [0, 1, 2, 5].includes(index) && (
                    <Icon file="profile-7.svg" />
                  )}
                  {skill}
                </span>
              ))}

              {!profile.skills.length && (
                <p className="text-sm text-gray-500">
                  Belum ada keahlian.
                </p>
              )}
            </div>

            <div className="border-t border-gray-200 pt-4">
              <div className="mb-2 flex justify-between gap-2 text-[11px]">
                <span className="text-gray-500">
                  Indeks Kesiapan Slicing / Tech-Handoff
                </span>
                <span className="font-semibold text-[#8B5B00]">
                  Tinggi (88%)
                </span>
              </div>
              <div
                role="progressbar"
                aria-label="Kesiapan slicing"
                aria-valuenow={88}
                aria-valuemin={0}
                aria-valuemax={100}
                className="h-2 rounded-full bg-gray-100"
              >
                <div className="h-full w-[88%] rounded-full bg-[#D89201]" />
              </div>
            </div>
          </Card>

          {/* Reputasi */}
          <Card
            title="Rapor Reputasi"
            trailing={<Icon file="profile-8.svg" />}
            className="xl:col-span-3 xl:col-start-10 xl:row-span-2 xl:row-start-1"
          >
            <div className="space-y-4 border-t border-gray-200 pt-4">
              {[
                ["profile-9.svg", "4.9", "Bebas Free-Rider Certified"],
                ["profile-10.svg", "8 Lomba", "Selesai & Naik Podium"],
                ["profile-11.svg", "120+ Poin", "Akumulasi TAK / SKPI Kampus"],
                ["profile-12.svg", "98%", "Tingkat Komitmen & On-Time"],
              ].map(([icon, value, caption]) => (
                <div
                  key={value}
                  className="flex items-center gap-3 rounded-2xl border border-gray-200 bg-[#F7F8FA] p-4"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white">
                    <Icon file={icon} />
                  </span>
                  <div>
                    <p className="text-xl font-bold">
                      {value}
                      {value === "4.9" && (
                        <span className="ml-1 text-[10px] text-[#8B5B00]">
                          / 5.0 ★
                        </span>
                      )}
                    </p>
                    <p className="mt-1 text-[10px] leading-4 text-gray-500">
                      {caption}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 flex justify-between gap-2 border-t border-gray-200 pt-4 text-[9px]">
              <span className="text-gray-500">
                Diaudit oleh sistem AI Podia
              </span>
              <span className="flex items-center gap-1 text-emerald-600">
                <Icon file="profile-13.svg" /> Aman
              </span>
            </div>
          </Card>

          {/* Portofolio */}
          <Card
            title="Portofolio Terverifikasi"
            icon="profile-14.svg"
            trailing={<Icon file="profile-15.svg" />}
            className="xl:col-span-4 xl:col-start-1 xl:row-start-2 xl:min-h-[440px]"
          >
            <p className="mb-4 text-xs leading-5 text-gray-500">
              Tautan portofolio telah melalui validasi keaslian kepemilikan
              repositori & file desain.
            </p>

            <div className="space-y-3">
              {portfolios.map(([mark, title, url, color, index]) => (
                <a
                  key={title}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 rounded-xl border border-gray-200 bg-gray-100 p-3 transition hover:border-[#D89201]"
                >
                  <span
                    className={
                      "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold text-white " +
                      color
                    }
                  >
                    {mark === "code" ? (
                      <Icon file="profile-17.svg" />
                    ) : (
                      mark
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold">{title}</p>
                    <p className="break-all text-[10px] text-gray-500">
                      {url.replace(/^https?:\/\//, "")}
                    </p>
                  </div>
                  {profile.editedLinks.includes(index) ? (
                    <span className="text-[9px] text-amber-700">
                      Pending
                    </span>
                  ) : (
                    <Icon file="profile-16.svg" />
                  )}
                </a>
              ))}
            </div>

            <a
              href="https://www.figma.com/design/7HqAVYhl1DqMtIJsAf9chL/SobatPodium?node-id=573-5362"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8 flex items-center gap-2 text-xs font-semibold text-[#8B5B00]"
            >
              Lihat preview interaktif Figma board
              <Icon file="profile-18.svg" />
            </a>
          </Card>

          {/* Riwayat */}
          <Card
            title="Riwayat Podium & Kompetisi"
            icon="profile-19.svg"
            trailing={
              <span className="text-[10px] text-gray-500">3 Terakhir</span>
            }
            className="xl:col-span-5 xl:col-start-5 xl:row-start-2 xl:min-h-[440px]"
          >
            <div className="space-y-3">
              {history.map(([medal, title, year, organizer, role, team]) => (
                <article
                  key={title}
                  className="rounded-2xl border border-gray-200 bg-[#FAFBFC] p-3"
                >
                  <div className="flex items-start gap-2">
                    <span>{medal}</span>
                    <h3 className="flex-1 text-xs font-semibold leading-5">
                      {title}
                    </h3>
                    <span className="rounded-full bg-gray-100 px-2 py-1 text-[9px] text-gray-500">
                      {year}
                    </span>
                  </div>
                  <p className="my-2 text-[11px] text-gray-500">
                    {organizer}
                  </p>
                  <div className="flex flex-wrap gap-2 text-[10px]">
                    <span className="rounded-full bg-[#FFDF94] px-2 py-1">
                      {role}
                    </span>
                    <span className="rounded-full bg-gray-100 px-2 py-1">
                      Tim: {team}
                    </span>
                  </div>
                </article>
              ))}
            </div>

            <details className="mt-4 text-[11px]">
              <summary className="cursor-pointer font-semibold text-[#8B5B00]">
                Buka Semua Riwayat ↗
              </summary>
              <p className="mt-2 text-gray-500">
                Total 5 kompetisi lainnya terarsip. Detail arsip belum
                tersedia pada data contoh.
              </p>
            </details>
          </Card>

          {/* Rapor kolaborasi */}
          <Card
            title="Rapor Kolaborasi (Peer Review) - Anti Free-Rider"
            icon="profile-20.svg"
            className="md:col-span-2 xl:col-span-12"
            trailing={
              <div className="flex items-center gap-3 rounded-2xl bg-gray-100 px-4 py-2">
                <div className="text-right text-[10px]">
                  <p className="text-gray-500">INDEKS KEANDALAN</p>
                  <p className="text-emerald-600">
                    100% Lulus Kriteria Tim
                  </p>
                </div>
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FEC008] text-sm font-bold">
                  4.9
                </span>
              </div>
            }
          >
            <p className="border-b border-gray-200 pb-5 text-sm text-gray-500">
              Ulasan riil dari rekan satu tim yang divalidasi setelah kompetisi
              dinyatakan usai.
            </p>

            <div className="mt-6 grid gap-5 md:grid-cols-2">
              {reviews.map((review, index) => (
                <article
                  key={review.name}
                  className="flex flex-col rounded-2xl border border-gray-200 bg-[#F8F9FB] p-5"
                >
                  <div className="flex items-start gap-3">
                    <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full">
                      <img
                        src={ASSET + review.photo}
                        alt={review.name}
                        className={
                          index === 0
                            ? "absolute -top-[17.02%] left-0 h-[134.03%] w-full"
                            : "h-full w-full object-cover"
                        }
                      />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-sm font-bold">{review.name}</h3>
                      <p className="mt-1 text-[10px] text-gray-500">
                        {review.role}
                      </p>
                    </div>
                    <span className="flex items-center gap-1 rounded-full border border-gray-200 bg-white px-2 py-1 text-xs">
                      <Icon file="profile-21.svg" />
                      {review.rating}
                    </span>
                  </div>

                  <blockquote className="my-5 flex-1 text-sm leading-6">
                    &ldquo;{review.text}&rdquo;
                  </blockquote>

                  <div className="flex flex-wrap gap-2 border-t border-gray-200 pt-3 text-[10px]">
                    <span
                      className={
                        "rounded-full px-2 py-1 " +
                        (index
                          ? "bg-[#FFDF94]"
                          : "bg-emerald-100 text-emerald-700")
                      }
                    >
                      {review.tags[0]}
                    </span>
                    <span className="rounded-full border border-gray-200 bg-white px-2 py-1">
                      {review.tags[1]}
                    </span>
                    <span className="ml-auto self-center text-gray-500">
                      {review.date}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          </Card>
        </div>
      </main>

      <footer className="mt-auto border-t border-gray-200 bg-white px-6 py-6 text-xs text-gray-500">
        <div className="mx-auto max-w-7xl">
          © 2026 SobatPodium. Platform Agregator Kompetisi Mahasiswa Indonesia
        </div>
      </footer>
    </div>
  );
}