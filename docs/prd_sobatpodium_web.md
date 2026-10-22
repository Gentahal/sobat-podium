# 📄 Product Requirements Document (PRD)

**Nama Proyek:** SobatPodium (Web Version)
**Deskripsi:** Platform Agregator Kompetisi & Profesional Matchmaking Mahasiswa
**Draft:** 2.0 (Final with UTS Specs)
**Status:** Ready for Review

## 1. Problem Statement

* **Information Overload (Kebisingan Informasi):** Info lomba sering tenggelam atau terlewat di grup WhatsApp/Discord yang berisik, membuat mahasiswa (seperti Dimas) kehilangan kesempatan, dan organisasi (seperti Sarah dari BEM) kesulitan mencapai target delegasi KPI.
* **Social Anxiety & Limited Circle (Keterbatasan Relasi):** Mahasiswa sering memiliki ide brilian namun circle pertemanan terbatas di fakultasnya saja. Mereka merasa canggung (*awkward*) jika harus mengirim *Direct Message* (DM) ke mahasiswa fakultas lain secara *random* tanpa tahu *skill* aslinya.
* **The "Free Rider" Phobia (Krisis Kepercayaan):** Mahasiswa ambisius enggan sembarangan merekrut anggota tim baru karena takut mendapatkan rekan yang tidak berkomitmen atau hanya "numpang nama".
* **Inefficient Team Formation (Batal Karena Tidak Ada Tim):** Banyak mahasiswa yang sebenarnya berminat ikut lomba, namun akhirnya batal mendaftar ke pihak kampus/penyelenggara hanya karena gagal menemukan tim.

## 2. Product Goals & Success Metrics

* **Efisiensi Kurasi Informasi:** 100% feed lomba diurutkan berdasarkan tingkat urgensi (*deadline* terdekat) agar tidak ada informasi krusial yang terlewat.
* **Meningkatkan Keberhasilan Matchmaking:** Pengguna dapat menemukan calon rekan dengan *skill* spesifik (lintas fakultas) dan mengirimkan undangan formal dalam waktu **< 3 menit**.
* **Membangun Ekosistem Terpercaya:** 80% tim yang selesai berkompetisi mengisi "Rapor Kolaborasi" (*Peer Review*) untuk membangun sistem reputasi anti *free rider*.
* **Mengurangi Hambatan Sosial:** 100% inisiasi komunikasi awal untuk pembentukan tim dilakukan melalui *form template* formal di dalam sistem, bukan via DM media sosial pribadi.

## 3. Target User & UX Constraints

### Primary User: Mahasiswa "Hustler/Hacker/Hipster" (Cth: Dimas - Mahasiswa DKV)
* **Karakteristik:** Ambisius, ingin mempercantik CV/Portofolio, butuh poin TAK, namun *circle* terbatas dan enggan basa-basi DM orang asing.
* **UX Constraint:** Desain harus menonjolkan validasi visual. Penggunaan *Chip/Pill* untuk *Skill Tags*, integrasi ikon link portofolio (GitHub/Behance), serta indikator "Lampu Hijau" (*Availability Status*).

### Secondary User: Pengurus Organisasi/BEM (Cth: Sarah - Staf Akademik)
* **Karakteristik:** Sibuk, terorganisir, berorientasi pada target KPI delegasi lomba.
* **UX Constraint:** Tampilan *Aggregator* harus sangat bersih dari "sampah" informasi. Navigasi pencarian dan *Quick Filter* harus berfungsi instan.

## 4. Prioritised User Stories & Acceptance Criteria

**P0 (Must-Have / MVP):** Wajib ada di peluncuran pertama.
**P1 (Should-Have):** Dikembangkan setelah antarmuka utama stabil.

| ID | Fitur (Prioritas) | User Story | Acceptance Criteria | 
| ----- | ----- | ----- | ----- |
| **US-01** | Autentikasi (**P0**) | Sebagai pengguna baru/lama, saya ingin mendaftar (Sign Up) dan masuk (Login) agar data saya tersimpan. | Form Login & Signup memiliki validasi sisi klien (wajib diisi, format email benar). |
| **US-02** | Dashboard (**P0**) | Sebagai pengguna, saya ingin melihat ringkasan (overview) aktivitas saya saat baru login. | Menampilkan metrik lomba tersimpan, notifikasi undangan tim, dan skor reputasi profil. |
| **US-03** | Aggregator Feed (**P0**) | Sebagai mahasiswa, saya ingin melihat daftar lomba yang bebas kebisingan agar fokus pada *deadline*. | Tersedia *Quick Filter Chips*. *Card* lomba menampilkan *Countdown Timer* penutupan. | 
| **US-04** | Skill & Profile (**P0**) | Sebagai mahasiswa, saya ingin memajang keahlian dan link portofolio agar dilirik oleh tim lain. | Profil menampilkan foto, *Skill Tags*, dan *toggle* "Open to Collaborate". | 
| **US-05** | Matchmaking (**P0**) | Sebagai pengguna, saya ingin memfilter pencarian mahasiswa berdasarkan *skill* atau fakultas. | Ada *search bar* dengan filter *dropdown*. Hasil pencarian menampilkan *Card* Profil. | 
| **US-06** | Undangan Formal (**P0**) | Sebagai mahasiswa, saya ingin mengajak orang lain ke tim saya tanpa canggung via DM IG/WA. | Terdapat tombol "Undang" yang membuka Form (Pilih Lomba, Peran). Ada opsi "Terima/Tolak". | 
| **US-07** | Rapor Kolaborasi (**P1**) | Sebagai pengguna, saya ingin menilai rekan setim pasca-lomba agar ketahuan jika *free rider*. | Terdapat UI Form *Peer Review* (Bintang 1-5 dan teks ulasan) yang tampil di profil publik. | 

## 5. Functional Requirements & Edge Cases (Frontend Focus)

### FR-1: Authentication & Form Validation
* **Requirement:** Halaman Login dan Sign Up yang ramah pengguna.
* **Edge Case Handling:** Jika pengguna memasukkan format email yang salah atau lupa mengisi password, munculkan *Inline Error Message* (teks merah di bawah kolom input) tanpa harus me-refresh halaman (Client-side validation).

### FR-2: Dashboard (Overview)
* **Requirement:** Halaman pendaratan utama (*landing*) setelah login yang berisi rangkuman data personal (*Personalized view*).
* **Edge Case Handling:** Jika pengguna baru belum pernah mengikuti lomba, tampilkan *Empty State UI* berupa ilustrasi menarik dengan tombol CTA "Eksplor Lomba Sekarang".

### FR-3: Aggregator UI (Mading Digital)
* **Requirement:** Menampilkan *Card* Lomba yang diurutkan *High-Urgency*.
* **Edge Case Handling:** Jika *deadline* lomba tersisa < 3 hari, teks *countdown timer* berubah warna menjadi Merah untuk memicu urgensi.

### FR-4: Profile & Availability Indicator
* **Requirement:** Jika *toggle* "Open to Collaborate" aktif, muncul titik hijau (*Green Light*).
* **Edge Case Handling:** Jika pengguna menerima undangan dan menekan "Terima", sistem frontend otomatis meredupkan (*disable*) tombol *toggle* agar tidak di-spam undangan baru.

## 6. Non-Functional Requirements (UX & Performa Front-End)
* **Clutter-Free Interface:** Menerapkan prinsip *generous whitespace* untuk mencegah beban kognitif.
* **Visual Validation:** *Skill* teknis/portofolio harus disimbolkan dengan logo asli (LinkedIn, GitHub) untuk *Trust*.
* **Responsiveness:** Tata letak web harus beradaptasi sempurna di Desktop (1440px) dan Mobile (390px).

## 7. Project Scope (Front-End Only)
### 🟢 In-Scope (UI/UX yang Dikerjakan)
Pembangunan antarmuka meliputi:
1. **Halaman Login & Sign Up:** Form autentikasi.
2. **Halaman Dashboard Overview:** Ringkasan status pengguna, notifikasi, dan *quick stats*.
3. **Halaman Aggregator:** *Hero*, *Quick Filters*, *Cards* Lomba.
4. **Halaman Detail Lomba:** Penjelasan lomba dan CTA Cari Rekan.
5. **Halaman Matchmaking:** *Search Engine* UI, Filter Panel, *User Cards*.
6. **Halaman Profil:** Identitas, *Skill Tags*, Portofolio, *Availability Toggle*.
7. **Halaman Inbox:** List Notifikasi Terima/Tolak Undangan.

## 8. Spesifikasi Teknis (Tugas Besar I - UTS)

### 8.1. Tech Stack Requirements
* **Framework Utama:** React.js / Vue.js / Next.js (Sesuai kesepakatan kelompok).
* **Styling:** Modern CSS (Flexbox & Grid) dipadukan dengan Tailwind CSS atau Bootstrap.
* **HTTP Client:** Menggunakan `Fetch API` atau `Axios`.
* **Data Source:** Menggunakan **Mock API** (file `.json` lokal di folder `/public/data/` atau platform *mocking* seperti JSONPlaceholder) untuk simulasi pengambilan data dinamis (Lomba, User, Undangan).

### 8.2. Struktur Halaman (7 Halaman Terkoneksi)
Aplikasi mematuhi syarat UTS (5-7 halaman) yang saling terhubung menggunakan *Router*:
1. `/login` & `/signup` : Autentikasi dengan client-side validation.
2. `/dashboard` : Overview metrik pengguna pasca-login.
3. `/lomba` : Aggregator Feed yang mem-fetch data dari `lomba.json`.
4. `/lomba/:id` : Detail Lomba spesifik.
5. `/matchmaking` : Direktori pencarian rekan tim (fetch data dari `users.json`).
6. `/profil/:id` : Profil publik portofolio dan reputasi rekan.
7. `/inbox` : Manajemen undangan kolaborasi masuk/keluar.

### 8.3. UI/UX States & Accessibility (Wajib UTS)
* **Loading & Error States:** Setiap melakukan *fetch API* (seperti memuat daftar lomba), antarmuka wajib menampilkan *Skeleton Loading/Spinner*. Jika gagal, munculkan blok UI pesan *error*.
* **Semantic HTML:** Menggunakan `<nav>`, `<main>`, `<section>`, dan `<article>`.
* **Accessibility (a11y):** Form, tautan, dan tombol harus bisa dinavigasi menggunakan tombol `Tab` pada *keyboard*.

### 8.4. Standar Kolaborasi (Git & Version Control)
* **Repository:** GitHub Publik (setup jelas dengan `README.md` dan `.gitignore`).
* **Branching Strategy:** Dilarang commit langsung ke `main`. Setiap mahasiswa membuat branch fitur sendiri (cth: `feature/login-ui`, `feature/fetch-lomba`).
* **Commit Messages:** Profesional dan deskriptif (contoh: `feat: add client-side validation for login form`).

## 9. Design Guidelines & Color Palette

### 🎨 Color Palette (Sesuai Brand Guidelines)
#### Primary Colors (Wajib - Focal Point & CTA)
- **Goldenrod:** `#D89201` (Digunakan untuk Tombol Utama/CTA, Indikator Urgensi, Ikon Navigasi Aktif, *Badge* Reputasi).
- **Amber (Primary Variant):** `#FEC008` (Digunakan untuk efek *hover* tombol utama, aksen ilustrasi).

#### Secondary Colors (Pendukung & Background Elemen)
- **Vivid Yellow:** `#FEC008` (Digunakan untuk *highlight* teks, elemen peringatan/perhatian).
- **Navajo White (Secondary Variant):** `#FEDC8A` (Digunakan untuk warna latar *Skill Tags* / *Pill*, *hover state* pada elemen sekunder).

#### Neutral Colors (Wajib UI - Keterbacaan & Ruang)
- **Text Dark:** `#0C0C20` (Digunakan untuk teks utama, judul, paragraf, dan *border* keras jika menggunakan gaya *brutalism* ringan).
- **Background White:** `#FFFFFF` (Digunakan untuk latar belakang kanvas utama dan *Card*).
- **Muted/Surface (Saran Tambahan untuk UI):** `#F3F4F6` (Abu-abu sangat terang untuk membedakan kanvas belakang dengan *Card* putih).

### Typography & Component Rules
- **Font Utama:** **Poppins** (Sans-Serif geometris yang memberi kesan modern, profesional namun tetap ramah untuk kalangan mahasiswa).
  - *Headings:* Poppins SemiBold / Bold (Warna: Text Dark `#0C0C20`).
  - *Body Text:* Poppins Regular / Medium.
- **Component Styling (Cards & Buttons):**
  - **Cards Lomba/User:** Tepi dibuat melengkung sedang (*border-radius*: `12px` - `16px`), gunakan *shadow* tipis agar konten menonjol dari latar belakang.
  - **Skill Tags/Pills:** Wajib menggunakan bentuk kapsul (*border-radius*: `999px`) dengan latar belakang *Navajo White* dan teks tebal agar *scannable* (mudah dipindai mata).
  - **Status Indicator:** Gunakan titik hijau solid (pulsing animation) berdampingan dengan foto profil untuk menandakan status "Open to Collaborate".