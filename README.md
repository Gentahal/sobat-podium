<div align="center">
  <img src="public/images/logo.png" alt="Logo SobatPodium" width="72" />
  <h1>SobatPodium</h1>
  <p><strong>Platform Agregator Kompetisi &amp; Matchmaking Tim Mahasiswa Lintas Fakultas</strong></p>

  <p>
    <a href="https://sobat-podium.vercel.app/">
      <img src="https://img.shields.io/badge/Live%20Demo-sobat--podium.vercel.app-D89201?style=for-the-badge&logo=vercel&logoColor=white" alt="Live Demo" />
    </a>
    <img src="https://img.shields.io/badge/Next.js-16.4-0C0C20?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="Next.js 16" />
    <img src="https://img.shields.io/badge/React-19.3-0C0C20?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React 19" />
    <img src="https://img.shields.io/badge/Tailwind%20CSS-v4-0C0C20?style=for-the-badge&logo=tailwindcss&logoColor=38BDF8" alt="Tailwind CSS v4" />
    <img src="https://img.shields.io/badge/Podium%20AI-Groq%20API-FEC008?style=for-the-badge" alt="Groq AI" />
  </p>
</div>

---

## Tentang Project

**SobatPodium** adalah aplikasi web yang dirancang untuk mempermudah mahasiswa menemukan informasi kompetisi secara terkurasi dan membangun tim lomba lintas fakultas secara cepat, formal, dan terpercaya.

Aplikasi ini menjawab empat kendala utama mahasiswa saat ingin mengikuti kompetisi:

| Permasalahan | Solusi di SobatPodium |
| --- | --- |
| **Kebisingan Informasi (*Information Overload*)** — Info lomba sering tenggelam di grup chat. | **Aggregator / Mading Digital** yang otomatis mengurutkan kompetisi berdasarkan *deadline* terdekat dengan penanda urgensi merah (`< 3 hari`). |
| **Keterbatasan Relasi & Canggung DM** — Sulit mencari rekan lintas fakultas tanpa basa-basi lewat media sosial pribadi. | **Direktori Matchmaking**, **Podium AI (AI Teammate Matcher)** berbahasa natural, serta **Modal Undangan Formal** dengan template pesan terstruktur. |
| **Ketakutan terhadap *Free Rider*** — Ragu merekrut anggota baru karena tidak tahu rekam jejak kontribusinya. | **Rapor Kolaborasi (*Peer Review*)** bintang 1–5 pasca-lomba, validasi tautan portofolio (GitHub, Behance, LinkedIn), dan penguncian otomatis status *Open to Collaborate* saat sudah bergabung di tim aktif. |
| **Batal Ikut Lomba Karena Tidak Ada Tim** — Punya minat dan ide tetapi gagal membentuk formasi tim sebelum batas daftar. | **Ruang Rekrutmen (`/buat-tim`)** yang menyesuaikan formasi target lomba dan langsung menampilkan rekomendasi kandidat siap undang instan. |

### Aktor & Hak Akses
- **Tamu (Belum Login):** Menjelajahi daftar kompetisi publik, melihat detail lomba, melihat profil publik mahasiswa, serta mengakses halaman Login/Daftar.
- **Mahasiswa (`student`):** Menggunakan seluruh fitur kolaborasi — Dashboard personal, Bookmark Lomba, Matchmaking & Podium AI, Ruang Rekrutmen (`/buat-tim`), Undangan Formal & Inbox, Rapor Kolaborasi, serta Kustomisasi Profil.
- **Pengurus Organisasi (`organizer`):** Memiliki seluruh akses Mahasiswa ditambah **Panel Kelola Lomba (`/competition/kelola`)** untuk mempublikasikan, memperbarui, dan menghapus data kompetisi.

---

## Anggota Kelompok

| No | NIM | Nama Lengkap | Fokus Kontribusi & Modul |
| :-: | --- | --- | --- |
| 1 | `103022400067` | **Genta Halilintar** | Setup Project, Autentikasi (`/login`, `/signup`), Dashboard (`/dashboard`), Integrasi API Backend, Podium AI (Groq API), Validasi & QA |
| 2 | `103022400029` | **Aufa Azzaky Arief** | Aggregator Lomba (`/competition`), Detail Lomba (`/competition/[id]`), Komponen Navbar & Filtering Lomba |
| 3 | `103022400119` | **Daniartha Wikus Nugroho** | Halaman Buat Tim / Ruang Rekrutmen (`/buat-tim`), Detail Tim & Sinkronisasi Template Undangan |
| 4 | `103022400024` | **Faras Aulia Prake** | Halaman Inbox Undangan (`/inbox`), Sinkronisasi Tim Aktif & Modal Etika Kolaborasi |
| 5 | `103022400018` | **Muhammad Zaidan Ramadhan** | Modul Profil Saya, Profil Publik & Kustomisasi Profil (`/profil`, `/profil/[id]`, `/profil/edit`), Validasi Profil & Ulasan |
| 6 | `103022430001` | **Ahmad Rajulu Alrasyid** | Halaman Matchmaking & Direktori Mahasiswa (`/matchmaking`), Modularisasi Komponen Matchmaking & Integrasi Model Groq AI |

---

## Fitur Utama & Bukti Antarmuka (UI)

Seluruh tangkapan layar di bawah ini diambil langsung dari versi *live* di [https://sobat-podium.vercel.app/](https://sobat-podium.vercel.app/) dan telah dikompresi ke format `.webp` di folder [`docs/screenshots/`](docs/screenshots/).

### 1. Autentikasi — Login & Registrasi (`/login`, `/signup`)
- **Validasi *client-side* secara *inline*** tanpa *refresh* halaman (format email, kekuatan kata sandi, batas maksimal 5 keahlian, serta validasi domain portofolio GitHub/Behance/LinkedIn).
- Dilengkapi pratinjau langsung kartu profil kolaborator saat mendaftar, toggle visibilitas kata sandi, pembaruan *access token* otomatis lewat *refresh token*, serta fitur keluar dari satu atau seluruh perangkat.

| Halaman Login (`/login`) | Halaman Registrasi (`/signup`) |
| :---: | :---: |
| ![Halaman Login](docs/screenshots/01-login.webp) | ![Halaman Registrasi](docs/screenshots/02-signup.webp) |

---

### 2. Dashboard Overview (`/dashboard`)
- Tata letak **Bento Grid** yang merangkum aktivitas pengguna pasca-login: status ketersediaan (*Open to Collaborate* / *Not Available*), metrik prestasi (Lomba Tersimpan, Undangan Masuk, Skor Reputasi, Rapor Diterima), kelola keahlian cepat, kotak masuk undangan terbaru (Terima/Tolak langsung), pengingat *deadline* terdekat, rekomendasi rekan, serta pintasan pengisian Rapor Kolaborasi.
- Bagi pengguna baru tanpa aktivitas, sistem otomatis menampilkan **Empty State** dengan tombol ajakan menjelajahi lomba.

![Halaman Dashboard](docs/screenshots/03-dashboard.webp)

---

### 3. Aggregator Kompetisi / Mading Digital (`/competition`)
- Menampilkan **Hero Kompetisi Prioritas** dengan tenggat paling dekat serta *feed* mading digital yang selalu terurut berdasarkan urgensi.
- Mendukung **Quick Filter Chips** (`Semua`, `Mendesak < 3 Hari`, kategori dinamis dari API), filter keahlian dari *sidebar*, indikator *countdown* merah untuk lomba dengan sisa waktu `< 3 hari`, dan metrik kurasi *real-time*.

![Aggregator Lomba](docs/screenshots/04-competition-feed.webp)

---

### 4. Detail Kompetisi & Rekomendasi Rekan (`/competition/[id]`)
- Menyajikan informasi lengkap kompetisi: deskripsi, penyelenggara, tautan halaman resmi, syarat keahlian wajib, ukuran formasi tim, total hadiah, tingkat lomba, dan *timeline* tahapan kompetisi.
- Menyediakan aksi **Buat Tim**, **Salin Tautan Lomba**, **Simpan Lomba**, serta daftar **Mahasiswa Siap Diajak** yang disaring otomatis sesuai kecocokan *skill* dan dapat difilter berdasarkan peran (*Hipster*, *Hacker*, *Hustler*).

![Detail Lomba](docs/screenshots/05-competition-detail.webp)

---

### 5. Lomba Tersimpan (`/competition/tersimpan`)
- Mengelola daftar kompetisi yang telah di-*bookmark* oleh pengguna, dipisahkan antara lomba yang masih aktif dan lomba yang sudah ditutup, lengkap dengan tombol hapus dari daftar tersimpan.

![Lomba Tersimpan](docs/screenshots/06-competition-saved.webp)

---

### 6. Kelola Lomba — Panel Khusus Organizer (`/competition/kelola`)
- Halaman khusus akun **Pengurus Organisasi (`organizer`)** untuk mempublikasikan kompetisi baru, mengubah informasi lomba yang masih aktif, dan menghapus lomba.
- Sistem menjaga integritas riwayat dengan mencegah penghapusan lomba yang sudah memiliki tim terbentuk atau sudah selesai.

![Panel Organizer Kelola Lomba](docs/screenshots/17-kelola-lomba-organizer.webp)

---

### 7. Matchmaking & Direktori Kolaborator (`/matchmaking`)
- Pencarian mahasiswa lintas fakultas dengan input kata kunci (*debounced*), *dropdown* fakultas, *filter chip* peran (*Hacker*, *Hipster*, *Hustler*), *filter skill* populer di *sidebar*, *toggle* **Hanya Open to Collaborate**, serta pengurutan (*Rekomendasi Terbaik*, *Rating Tertinggi*, *Nama A–Z*).
- Setiap kartu menampilkan status ketersediaan, skor reputasi, *skill tags*, jumlah portofolio terverifikasi, tautan profil publik, dan tombol **Undang ke Tim**.

| Filter Bar, Hero & Sidebar Skill | Direktori Kartu Mahasiswa |
| :---: | :---: |
| ![Matchmaking Filter](docs/screenshots/07-matchmaking-filter.webp) | ![Matchmaking Direktori](docs/screenshots/08-matchmaking-directory.webp) |

---

### 8. Podium AI — AI Teammate Matcher (`/matchmaking` · `/api/ai/teammate-match`)
- Fitur pencocokan rekan tim berbasis bahasa natural (contoh: *"Aku butuh anak backend yang paham Node.js buat lomba hackathon fintech"*) yang ditenagai **Groq API** melalui Next.js Server Route Handler agar kredensial API tetap aman di sisi server.
- Menampilkan kandidat paling relevan lengkap dengan **persentase skor kecocokan**, **alasan konkret berbasis data profil**, *highlight* keahlian, serta tombol **Undang ke Tim** yang otomatis meneruskan saran peran dan catatan alasan ke modal undangan.
- Dilengkapi pra-seleksi kandidat, *rate limiting*, dan sanitasi anti-halusinasi agar AI hanya merekomendasikan profil valid yang ada di direktori.

![Podium AI Teammate Matcher](docs/screenshots/09-ai-teammate-matcher.webp)

---

### 9. Modal Undangan Kolaborasi Formal
- Menggantikan pendekatan canggung lewat DM media sosial pribadi dengan formulir undangan terstruktur: pilihan **Target Lomba**, **Peran yang Ditawarkan**, pilihan **Template Pesan** (*Formal Standar* / *Kolaborasi Lintas Fakultas*), dan kolom pesan yang bisa disesuaikan.
- Dapat dibuka langsung dari Matchmaking, Podium AI, Detail Lomba, maupun Profil Publik.

![Modal Undangan Formal](docs/screenshots/10-modal-undangan.webp)

---

### 10. Buat Tim / Ruang Rekrutmen (`/buat-tim`)
- Formasi slot anggota di bagian *hero* otomatis menyesuaikan kuota maksimal (`teamSizeMax`) dari lomba yang dipilih.
- Menyediakan konfigurasi nama tim, pemilihan target lomba & divisi, seleksi syarat *skill tags*, kustomisasi template pesan undangan, serta daftar **Rekomendasi Kandidat Cocok** dengan persentase kecocokan dan tombol **Undang Instan**.

![Halaman Buat Tim](docs/screenshots/11-buat-tim.webp)

---

### 11. Inbox Undangan & Protokol Anti-Free-Rider (`/inbox`)
- Mengelola seluruh undangan dalam tiga tab utama: **Undangan Masuk**, **Undangan Terkirim** (dengan opsi batalkan undangan yang masih menunggu), dan **Menunggu Rapor**, dilengkapi filter status serta metrik kolaborasi.
- Saat pengguna menekan **Terima & Gabung**, status *Open to Collaborate* otomatis dinonaktifkan dan dikunci selama kompetisi tim masih berjalan agar pengguna fokus dan tidak menerima *spam* undangan baru.

![Halaman Inbox Undangan](docs/screenshots/12-inbox-undangan.webp)

---

### 12. Rapor Kolaborasi / Peer Review (Modal di `/inbox`)
- Setelah *deadline* kompetisi berakhir, anggota tim dapat saling menilai rekan setim melalui **Form Rapor Kolaborasi**: memilih rekan setim, peran, **Rating Kontribusi 1–5 bintang**, dan menuliskan ulasan kinerja.
- Hasil penilaian langsung memperbarui skor reputasi dan tampil secara transparan di profil publik rekan tersebut sebagai mekanisme anti *free-rider*.

![Modal Rapor Kolaborasi](docs/screenshots/13-rapor-kolaborasi.webp)

---

### 13. Profil Saya, Profil Publik & Kustomisasi Profil (`/profil`, `/profil/[id]`, `/profil/edit`)
- **Profil Saya (`/profil`):** Menampilkan identitas mahasiswa, kontrol status *Open to Collaborate*, daftar keahlian beserta persentase kelengkapan profil, **Rapor Reputasi** + distribusi bintang, tautan portofolio terverifikasi, riwayat podium & kompetisi, ulasan rekan, serta pengaturan keamanan akun.
- **Profil Publik (`/profil/[id]`):** Versi publik untuk calon kolaborator (menyembunyikan data privat seperti email dan NIM) dengan tombol **Undang ke Tim** dan **Beri Ulasan Kolaborasi**.
- **Kustomisasi Profil (`/profil/edit`):** Form pembaruan data diri, bio, peran utama tim, *skill tags*, dan tautan portofolio dengan validasi domain sebelum menyimpan.

| Profil Saya (`/profil`) | Profil Publik (`/profil/[id]`) |
| :---: | :---: |
| ![Profil Saya](docs/screenshots/14-profil-saya.webp) | ![Profil Publik](docs/screenshots/15-profil-publik.webp) |

**Kustomisasi Profil (`/profil/edit`):**

![Edit Profil](docs/screenshots/16-profil-edit.webp)

---

## Peta Rute Aplikasi

| Rute | Halaman / Endpoint | Akses |
| --- | --- | --- |
| `/` | Redirect otomatis ke `/login` | Publik |
| `/login`, `/signup` | Autentikasi (Masuk & Daftar) | Publik |
| `/dashboard` | Dashboard Overview personal | Login |
| `/competition` | Aggregator Lomba / Mading Digital | Publik |
| `/competition/[id]` | Detail Lomba & Rekomendasi Rekan | Publik (rekomendasi: Login) |
| `/competition/tersimpan` | Daftar Lomba Tersimpan | Login |
| `/competition/kelola` | Panel Kelola Lomba (CRUD) | Organizer |
| `/matchmaking` | Direktori Mahasiswa & Podium AI | Login |
| `/buat-tim` | Ruang Rekrutmen & Pembentukan Tim | Login |
| `/inbox` | Undangan Masuk/Terkirim & Rapor Kolaborasi | Login |
| `/profil` | Profil Saya & Keamanan Akun | Login |
| `/profil/[id]` | Profil Publik Rekan | Publik |
| `/profil/edit` | Kustomisasi / Edit Profil | Login |
| `POST /api/ai/teammate-match` | Server Route Handler AI Teammate Matcher (Groq) | Bearer Token |

---

## Tech Stack & Struktur Proyek

### Tech Stack
- **Framework:** Next.js `16.4.2` (App Router, Turbopack, `cacheComponents`, `partialPrefetching`)
- **UI Library:** React `19.3.0`, Tailwind CSS `v4`, `lucide-react`, font `Poppins` (`next/font/google`)
- **AI Integration:** Groq API (`openai/gpt-oss-120b` default) melalui server-side Route Handler (`app/api/ai/teammate-match/route.js`)
- **API & Auth Handling:** Proxy rewrite `/api/:path*` → backend REST API (`be-web-sobat-podium`) melalui `lib/backend-url.mjs` dan manajemen JWT *auto-refresh* di `lib/api.js`
- **Deployment:** Vercel (`https://sobat-podium.vercel.app/`)

### Struktur Direktori
```text
sobat-podium/
├── app/
│   ├── api/ai/teammate-match/   # Route Handler server-side untuk Podium AI (Groq)
│   ├── buat-tim/                # Halaman Ruang Rekrutmen / Buat Tim
│   ├── competition/             # Aggregator, Detail [id], Tersimpan, & Kelola (Organizer)
│   ├── dashboard/               # Dashboard Bento Overview
│   ├── inbox/                   # Undangan Masuk/Terkirim & Menunggu Rapor
│   ├── login/ & signup/         # Halaman Autentikasi
│   ├── matchmaking/             # Direktori Mahasiswa & Podium AI
│   └── profil/                  # Profil Saya, Profil Publik [id], & Edit Profil
├── components/
│   ├── buat-tim/                # Komponen Atomic Design (atoms, molecules, organisms)
│   ├── competition/             # CompetitionCard & BentoCard
│   ├── detail-team/             # Komponen detail formasi tim
│   ├── layout/                  # Navbar responsif (desktop + mobile hamburger)
│   ├── matchmaking/             # AiTeammateMatcher, FilterBar, MahasiswaCard, dll.
│   ├── modals/                  # InviteModal & ReviewModal (Rapor Kolaborasi)
│   ├── profile/                 # ProfileView & ProfileCard
│   ├── sidebar/                 # RequiredSkillsCard & CurationMetridCard
│   └── ui/                      # Breadcrumb, FilterChips, SkeletonCard, InlineErrorState
├── docs/
│   ├── screenshots/             # Screenshot bukti UI terkompresi (.webp)
│   ├── prd_sobatpodium_web.md   # Product Requirements Document
│   ├── sobatpodium_design.md    # Design System & UI/UX Specification
│   ├── FLOW_DAN_QA.md           # Flow End-to-End & Laporan QA
│   ├── MANUAL_UI_TEST.md        # Panduan Manual UI Testing
│   └── qa/api-qa.mjs            # Script pengujian API otomatis
├── lib/                         # API client, auth hooks, backend URL resolver, AI matcher
└── public/                      # Logo dan aset statis
```

---

## Cara Menjalankan Secara Lokal

### Prasyarat
- **Node.js** versi `20+` dan **npm**
- Backend `be-web-sobat-podium` yang berjalan lokal (default `http://localhost:3001/api`) atau URL backend yang sudah di-*deploy*
- *(Opsional)* **Groq API Key** dari [console.groq.com/keys](https://console.groq.com/keys) untuk mengaktifkan fitur **Podium AI (AI Teammate Matcher)**

### Langkah Instalasi

1. **Clone repository dan pasang dependensi**
   ```bash
   git clone https://github.com/Gentahal/sobat-podium.git
   cd sobat-podium
   npm install
   ```

2. **Konfigurasi variabel lingkungan**
   Salin `.env.example` menjadi `.env.local` lalu sesuaikan nilainya:
   ```bash
   cp .env.example .env.local
   ```
   ```env
   # URL Backend API (lokal atau production)
   NEXT_PUBLIC_API_URL=http://localhost:3001/api

   # Groq API untuk Podium AI (server-side only, jangan gunakan prefix NEXT_PUBLIC_)
   GROQ_API_KEY=your_groq_api_key_here
   GROQ_MODEL=openai/gpt-oss-120b
   ```

3. **Jalankan server pengembangan**
   ```bash
   npm run dev
   ```
   Buka [http://localhost:3000](http://localhost:3000) di browser.

### Perintah Tersedia
```bash
npm run dev     # Menjalankan development server Next.js
npm run build   # Build produksi
npm run start   # Menjalankan hasil build produksi
npm run lint    # Memeriksa linting dengan ESLint
```

### Akun Demo
Untuk mencoba langsung seluruh alur aplikasi (baik di *live demo* maupun lingkungan lokal yang sudah di-*seed*):

| Peran | Email | Password |
| --- | --- | --- |
| **Mahasiswa** | `dimas@student.ac.id` | `password123` |
| **Organizer (Pengurus Organisasi)** | `sarah@student.ac.id` | `password123` |

---

## Dokumentasi & Quality Assurance

Dokumentasi perancangan dan pengujian lengkap tersedia di direktori `docs/`:
- **[Product Requirements Document (PRD)](docs/prd_sobatpodium_web.md)** — Problem statement, user stories (`US-01` s.d. `US-07`), dan functional requirements (`FR-1` s.d. `FR-5`).
- **[Design System & UI/UX Specification](docs/sobatpodium_design.md)** — Panduan Bento Grid, palet warna, tipografi `Poppins`, dan aksesibilitas.
- **[Flow End-to-End & Laporan QA](docs/FLOW_DAN_QA.md)** — Diagram alur, arsitektur token, hasil QA API otomatis (`101/101 PASS`), dan QA UI manual (`44/44 PASS`).
- **[Panduan Manual UI Testing](docs/MANUAL_UI_TEST.md)** — 20 skenario uji (`TC-01` s.d. `TC-20`) untuk verifikasi antarmuka desktop (`1440px`) dan mobile (`390px`).
