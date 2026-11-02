import Link from "next/link";

const skills = [
  "UI/UX Design",
  "React.js",
  "Figma Layout",
  "Design System",
  "User Research",
  "User Persona",
  "Wireframing",
  "Usability Testing",
];

const roles = [
  ["🎨", "Hipster (Lead UI/UX)", "Desain, Interaksi, User Research"],
  ["💻", "Hacker (Teknis)", "Frontend, Backend, AI / Data Science"],
  ["📊", "Hustler (Bisnis & Pitch)", "Pitching, Business Model, Finance"],
];

const portfolios = [
  ["GitHub Repository", "https://github.com/daniartha"],
  ["Behance Portfolio", "https://behance.net/daniartha"],
  ["LinkedIn Profile", "https://linkedin.com/in/daniartha"],
];

const statistics = [
  ["95%", "Kelengkapan Profil"],
  ["24x", "Profil Dilihat Pekan Ini"],
  ["4.9 ★", "Skor Rapor Kolaborasi"],
  ["120", "Poin TAK / Portofolio"],
];

const inputClass =
  "mt-1 w-full rounded-xl border border-white/10 bg-[#16152F] px-3 py-2 text-sm text-white outline-none focus:border-[#D89201]";

function Card({ title, children }) {
  return (
    <section className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm">
      <h2 className="mb-4 text-lg font-semibold">{title}</h2>
      {children}
    </section>
  );
}

export default function EditProfilePage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F8F9FA] text-[#0C0C20]">
      <main className="w-full max-w-7xl mx-auto px-4 md:px-8 lg:px-12 py-4">
        <nav
          aria-label="Breadcrumb"
          className="mb-8 flex flex-wrap gap-3 text-sm font-semibold"
        >
          <Link
            href="/profil"
            className="text-gray-500 hover:text-[#D89201]"
          >
            PROFIL KAMU ›
          </Link>

          <span className="text-[#D89201]">
            KUSTOMISASI PROFIL
          </span>
        </nav>

        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-3xl font-bold">
              Kustomisasi Profil
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Lengkapi identitas dan keahlian untuk mendukung kolaborasi tim.
            </p>
          </div>

          <button
            type="button"
            disabled
            className="cursor-not-allowed rounded-full bg-[#D89201] px-6 py-3 text-sm font-semibold opacity-60"
          >
            Simpan Perubahan
          </button>
        </div>

        {/* Identitas */}
        <section className="rounded-3xl bg-[#0C0C20] p-6 text-white shadow-md">
          <div className="flex flex-col gap-6 sm:flex-row">
            <div className="flex shrink-0 flex-col items-center gap-3">
              <img
                src="/assets/sobatpodium/profile-3.png"
                alt="Daniartha Wiku"
                className="h-24 w-24 rounded-full border-4 border-[#D89201]/50 object-cover"
              />

              <button
                type="button"
                disabled
                className="cursor-not-allowed rounded-full bg-white/10 px-4 py-2 text-xs opacity-60"
              >
                Ubah Foto
              </button>
            </div>

            <div className="min-w-0 flex-1 space-y-4">
              <label className="block">
                <span className="text-xs text-[#FEDC8A]">
                  NAMA LENGKAP & GELAR MAHASISWA
                </span>

                <input
                  type="text"
                  name="name"
                  autoComplete="name"
                  defaultValue="Daniartha Wiku"
                  className={inputClass}
                />
              </label>

              <div className="grid gap-4 md:grid-cols-2">
                <label className="block">
                  <span className="text-xs text-gray-400">
                    Program Studi & Fakultas
                  </span>

                  <input
                    type="text"
                    name="study"
                    defaultValue="Desain Komunikasi Visual (DKV)"
                    className={inputClass}
                  />
                </label>

                <div className="grid grid-cols-2 gap-3">
                  <label className="block">
                    <span className="text-xs text-gray-400">
                      NIM
                    </span>

                    <input
                      type="text"
                      name="nim"
                      defaultValue="103022400119"
                      className={inputClass}
                    />
                  </label>

                  <label className="block">
                    <span className="text-xs text-gray-400">
                      Semester Aktif
                    </span>

                    <select
                      name="semester"
                      defaultValue="5"
                      className={inputClass}
                    >
                      {Array.from({ length: 14 }, (_, index) => (
                        <option
                          key={index + 1}
                          value={String(index + 1)}
                        >
                          Semester {index + 1}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              </div>
            </div>
          </div>

          <label className="mt-6 block border-t border-white/10 pt-5">
            <span className="text-xs text-[#FEDC8A]">
              BIO & PERSONA KOMPETISI (ELEVATOR PITCH)
            </span>

            <textarea
              name="bio"
              rows={4}
              defaultValue="Fokus pada Product Interface, Design System skalabel, dan riset pengguna berbasis empati. Berpengalaman 3x hackathon nasional tanpa pernah mangkir saat deadline sprint."
              className={`${inputClass} resize-y leading-6`}
            />
          </label>
        </section>

        <div className="my-5 grid items-start gap-5 lg:grid-cols-3">
          {/* Peran */}
          <Card title="Peran Utama Tim">
            <p className="mb-4 text-sm leading-5 text-gray-500">
              Pilih peran yang sesuai dengan keahlianmu.
            </p>

            <fieldset className="space-y-3">
              <legend className="sr-only">
                Pilihan peran utama
              </legend>

              {roles.map(([emoji, name, description], index) => (
                <label
                  key={name}
                  className="flex cursor-pointer items-center gap-3 rounded-xl border border-gray-200 p-3 has-[:checked]:border-[#D89201] has-[:checked]:bg-[#FFFBF1]"
                >
                  <span className="text-xl">{emoji}</span>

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
                    value={name}
                    defaultChecked={index === 0}
                    className="accent-[#D89201]"
                  />
                </label>
              ))}
            </fieldset>
          </Card>

          {/* Keahlian */}
          <Card title="Kelola Skill Tags">
            <p className="mb-4 text-sm leading-5 text-gray-500">
              Keahlian teknis dan alat yang dikuasai.
            </p>

            <input
              type="text"
              disabled
              aria-label="Tambah keahlian"
              placeholder="Tambah keahlian baru..."
              className="mb-4 w-full cursor-not-allowed rounded-xl border border-gray-200 bg-gray-100 px-3 py-3 text-xs"
            />

            <div className="flex flex-wrap gap-2">
              {skills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-full bg-[#FEDC8A] px-3 py-2 text-xs font-medium"
                >
                  {skill}
                </span>
              ))}
            </div>

            <p className="mt-4 text-xs text-gray-500">
              {skills.length} keahlian terpilih
            </p>
          </Card>

          {/* Portofolio */}
          <Card title="Tautan Portofolio Validasi">
            <p className="mb-4 text-sm leading-5 text-gray-500">
              Tautan repositori dan portofolio karya mahasiswa.
            </p>

            <div className="space-y-3">
              {portfolios.map(([label, url]) => (
                <label
                  key={label}
                  className="block rounded-xl border border-gray-200 bg-gray-50 p-3"
                >
                  <span className="text-[10px] font-semibold uppercase text-gray-500">
                    {label}
                  </span>

                  <input
                    type="url"
                    defaultValue={url}
                    className="mt-2 w-full rounded border border-gray-200 bg-white px-2 py-2 text-xs outline-none focus:border-[#D89201]"
                  />
                </label>
              ))}
            </div>
          </Card>
        </div>

        {/* Statistik */}
        <Card title="Statistik & Bobot Profil">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {statistics.map(([value, label]) => (
              <div
                key={label}
                className="rounded-2xl border border-gray-200 bg-gray-50 p-4"
              >
                <p className="text-2xl font-bold">{value}</p>
                <p className="mt-1 text-xs text-gray-500">{label}</p>
              </div>
            ))}
          </div>

          <div className="mt-6">
            <div className="mb-2 flex justify-between text-xs">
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

        <Link
          href="/profil"
          className="mt-6 inline-block text-sm font-semibold text-[#8B5B00] hover:underline"
        >
          ← Kembali ke Profil
        </Link>
      </main>

      <footer className="mt-auto border-t border-gray-200 bg-white px-6 py-6 text-center text-xs text-gray-500">
        © 2026 SobatPodium. Platform Agregator Kompetisi Mahasiswa Indonesia.
      </footer>
    </div>
  );
}