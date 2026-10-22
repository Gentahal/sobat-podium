# 🎨 Design System & UI/UX Specification: SobatPodium (Web)

**Nama Proyek:** SobatPodium (Web Version)  
**Deskripsi:** Platform Agregator Kompetisi & Profesional Matchmaking Mahasiswa  
**Gaya Visual Utama:** Modular Bento Grid Architecture (Ref: *CRE8TOPIA Bento Style*) + Light Neo-Brutalist Contrast  
**Target Resolusi:** Desktop (`1440px`) & Mobile (`390px`)  
**Dokumen Referensi:** `prd_sobatpodium_web.md`, `uiux-technical-dictionary.md`, `stitch-prompt-generator.md`

---

## 1. Design Philosophy & Experience Modeling (Be / Do / Feel)

Mengacu pada kerangka *Experience Modeling* (Hassenzahl) dan *Emotional Design* (Norman), desain **SobatPodium** menerjemahkan masalah utama mahasiswa (*Information Overload*, *Social Anxiety*, dan *Free Rider Phobia*) ke dalam tiga lapisan tujuan pengalaman:

| Level | Definisi UX | Implementasi pada SobatPodium |
| :--- | :--- | :--- |
| **Be-Goals (Why)** | Kebutuhan psikologis akan *Competence* (kompetensi), *Relatedness* (koneksi lintas fakultas), dan *Trust* (rasa aman dari *free rider*). | Tampilan profil yang memvalidasi keahlian secara visual melalui *Skill Pills*, lencana reputasi *Rapor Kolaborasi*, dan kesan eksklusif/profesional layaknya portofolio agensi kreatif. |
| **Do-Goals (What)** | Aktivitas konkret yang ingin diselesaikan pengguna dalam waktu singkat (**< 3 menit**). | Menemukan lomba dengan *deadline* terdekat, memfilter calon rekan lintas jurusan berdasarkan *skill*, dan mengirim undangan tim formal tanpa basa-basi via DM pribadi. |
| **Motor-Goals (How)** | Operasi fisik pada antarmuka (*tap*, *click*, *hover*, *tab navigation*). | Memanfaatkan **Bento Grid** yang mengelompokkan informasi secara modular (*Law of Common Region*), *Quick Filter Chips* sekali klik, dan *Modal Form* terstruktur. |

### Prinsip Psikologi & Heuristik UX yang Diterapkan
1. **Law of Common Region (Gestalt):** Setiap modul fitur (Hero, Statistik, *Skill Cloud*, *Feed Lomba*, *Matchmaking*) dibungkus dalam *Bento Card* dengan batas dan latar yang tegas untuk mencegah beban kognitif (*Cognitive Load*).
2. **Von Restorff Effect (Isolation Effect):** Kartu Lomba dengan sisa waktu **< 3 hari** menggunakan aksen warna Merah Urgensi pada *Countdown Timer* dan kartu Hero menggunakan kontras gelap (`#0C0C20`) di tengah kanvas terang agar langsung menarik titik fokus (*Focal Point*).
3. **Hick's Law:** Mengurangi waktu pengambilan keputusan saat mengundang rekan tim dengan mengganti kolom chat bebas menjadi *Form Template* terstruktur (Pilih Lomba + Pilih Peran).
4. **Fitts's Law:** Tombol aksi utama (*Primary CTA* seperti "Undang ke Tim" dan "Cari Rekan") memiliki ukuran target sentuh minimal `48px` dan ditempatkan pada posisi yang mudah dijangkau (pojok kanan atas kartu atau *sticky bar*).

---

## 2. Visual Language: Adaptasi Referensi "Bento Style"

Berdasarkan analisis referensi visual *CRE8TOPIA Bento Grid*, berikut adalah aturan adaptasi elemen estetika ke dalam identitas brand **SobatPodium**:

| Elemen Referensi Bento | Karakteristik Visual Asli | Adaptasi pada SobatPodium (PRD Compliant) |
| :--- | :--- | :--- |
| **Floating Pill Navbar** | Bar navigasi di bagian atas dengan latar abu-abu lembut, *search bar* kapsul putih, tombol CTA hitam bulat, dan ikon *grid* `3x3`. | Menggunakan latar permukaan `#F3F4F6`, logo **SobatPodium** di kiri, menu utama (`Dashboard`, `Eksplor Lomba`, `Matchmaking`, `Inbox`), *Search Bar* kapsul (`#FFFFFF`), tombol CTA cepat (`#0C0C20` teks putih / `#D89201` aksen), serta indikator profil. |
| **Hero Dark Bento Card** | Kartu besar berlatar hitam pekat (`#0C0C20`), tipografi putih tebal, tumpukan avatar (*avatar stack*), dan **potongan sudut kanan atas (*notched corner*)** dengan tombol panah bulat (`↗`). | Digunakan sebagai *Focal Point* pada halaman `/dashboard` dan `/lomba`. Menampilkan *headline* utama, tumpukan avatar "Mahasiswa Siap Kolaborasi (`+2k`)" dengan titik hijau, dan tombol bulat bertekstur di sudut kanan atas untuk aksi cepat. |
| **Interactive Tag Cloud Card** | Kartu dengan *badge* hitam kecil di kiri atas dan kumpulan kapsul *tags* (`Brand`, `Figma Design`, `UI/UX`) yang bertumpuk dinamis di bagian bawah. | Diadaptasi menjadi modul **"Filter Keahlian Populer" (*Trending Skills*)** menggunakan kapsul warna **Navajo White (`#FEDC8A`)** dan **Background White (`#FFFFFF`)** dengan border tipis `#0C0C20` (`React.js`, `UI/UX Figma`, `Business Case`, `Copywriting`, `Data Science`). |
| **Vertical KPI Pillar** | Kolom vertikal sempit di sisi kanan yang memuat 4 metrik angka besar (`125+`, `12+`, `30+`, `98%`) beserta ikon di dalam lingkaran putih. | Diadaptasi pada `/dashboard` untuk menampilkan metrik personal & platform: **Lomba Tersimpan**, **Undangan Masuk**, **Skor Reputasi (`4.9/5.0`)**, dan **Tingkat Respons Tim (`98%`)**. |
| **Tinted Action Cards** | Kartu berukuran sedang/kecil dengan *pill label* di kiri atas (`About us`, `New release`), ikon panah diagonal (`↗`) di kanan atas, dan teks judul di kiri bawah. | Digunakan untuk **Card Lomba** dan **Highlight Matchmaking**. Latar belakang menggunakan gradasi halus dari `#FEDC8A` (Navajo White) atau `#F3F4F6` (Muted Surface) dengan sub-kartu putih bersih di dalamnya. |

---

## 3. Design Tokens (Color Palette, Typography & Spacing)

### 3.1. Color Tokens (CSS Variables)

Menggabungkan palet wajib pada PRD Bab 9 dengan warna semantik untuk kebutuhan *Edge Cases* (FR-1, FR-3, FR-4):

```css
:root {
  /* Primary Brand Colors (Focal Point & CTA) */
  --color-primary-goldenrod: #D89201;   /* Primary CTA, Active Nav Icon, Reputation Badge */
  --color-primary-amber: #FEC008;       /* Primary Button Hover, Highlight Text, Star Rating */

  /* Secondary Brand Colors (Pills & Accents) */
  --color-secondary-vivid: #FEC008;     /* Attention Banner, Featured Border */
  --color-secondary-navajo: #FEDC8A;    /* Skill Tags / Pills Background, Secondary Card Tint */

  /* Neutral Colors (Canvas, Surface & Typography) */
  --color-neutral-dark: #0C0C20;        /* Headings, Body Text, Hero Dark Card Bg, Hard Borders */
  --color-neutral-white: #FFFFFF;       /* Main Canvas Background, Inner Bento Cards */
  --color-neutral-surface: #F3F4F6;     /* Bento Module Background, Navbar Pill Surface */
  --color-neutral-muted: #6B7280;       /* Subtitles, Captions, Inactive Icons, Helper Text */
  --color-neutral-border: #E5E7EB;      /* Subtle Card Dividers & Input Borders */

  /* Semantic Status Colors (PRD Edge Cases) */
  --color-semantic-urgent: #DC2626;     /* FR-1 Inline Error & FR-3 Deadline < 3 Days Timer */
  --color-semantic-urgent-bg: #FEE2E2;  /* Soft Red Pill Background for H-3 Countdown */
  --color-semantic-available: #10B981;  /* FR-4 Green Light "Open to Collaborate" Pulsing Dot */
  --color-semantic-available-bg: #D1FAE5;
}
```

#### Aturan Kontras & Aksesibilitas (WCAG AA)
* **Teks di atas `#D89201` (Goldenrod) atau `#FEC008` (Amber) atau `#FEDC8A` (Navajo White):** Wajib menggunakan warna teks **`#0C0C20` (Text Dark)** untuk menjamin rasio kontras $> 7:1$ (AAA).
* **Teks di atas `#0C0C20` (Hero Dark Card):** Wajib menggunakan **`#FFFFFF` (White)** atau aksen **`#FEC008` (Amber)**.

---

### 3.2. Typography Scale (Font Family: `Poppins`)

Seluruh hierarki teks menggunakan *geometric sans-serif* **Poppins** untuk memadukan kesan tegas khas mahasiswa produktif dan keterbacaan tinggi pada modul Bento.

| Token Level | Ukuran (`rem` / `px`) | Font Weight | Line Height | Letter Spacing | Penggunaan Utama |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `display-hero` | `2.5rem` (`40px`) | `700` (Bold) | `1.15` | `-0.02em` | Headline utama pada Hero Dark Bento Card. |
| `heading-1` | `2rem` (`32px`) | `700` (Bold) | `1.2` | `-0.02em` | Judul halaman (`/lomba/:id`, `/profil/:id`) & Angka KPI Bento (`125+`). |
| `heading-2` | `1.5rem` (`24px`) | `600` (SemiBold) | `1.3` | `-0.01em` | Judul seksi Bento & sub-kartu utama. |
| `heading-3` | `1.125rem` (`18px`) | `600` (SemiBold) | `1.4` | `0em` | Judul *Card* Lomba dan Nama Mahasiswa pada *User Card*. |
| `body-base` | `1rem` (`16px`) | `400` (Regular) | `1.5` | `0em` | Paragraf deskripsi lomba, ulasan *Peer Review*, dan input form. |
| `body-medium` | `0.875rem` (`14px`) | `500` (Medium) | `1.4` | `0em` | Navigasi, *Quick Filter Chips*, metadata fakultas/jurusan. |
| `caption-pill` | `0.75rem` (`12px`) | `600` (SemiBold) | `1.2` | `+0.02em` | *Skill Tags/Pills*, label sudut Bento (`Our service` style), *Countdown badge*. |

---

### 3.3. Layout, Grid & Shape Language

* **8-Point Grid System:** Seluruh *padding*, *margin*, dan *gap* menggunakan kelipatan `8px` (`8px`, `16px`, `24px`, `32px`, `48px`).
* **Desktop Bento Grid (`1440px`):**
  * Max Container Width: `1360px` (dengan *horizontal padding* `40px`).
  * Grid Structure: `12-column CSS Grid` dengan `gap: 20px`.
  * Outer Canvas: `#FFFFFF` dengan pembungkus modul `#F3F4F6` atau langsung kartu Bento di atas `#FFFFFF`.
* **Mobile Responsive Grid (`390px`):**
  * Container Padding: `16px`.
  * Grid Structure: `1-column vertical stack` (atau `2-column` untuk kartu metrik KPI kecil) dengan `gap: 16px`.
  * Navigasi bawah (*Bottom Navigation Bar*) menggantikan menu tengah pada *Top Navbar*.
* **Corner Radius (Bento Curvature):**
  * `radius-bento-lg`: `24px` (Untuk Hero Dark Card, Container Bento Utama, dan Modal Dialog).
  * `radius-card-md`: `16px` (Sesuai PRD Bab 9: `12px–16px` untuk *Card* Lomba dan *Card* Profil Mahasiswa).
  * `radius-pill`: `999px` (Wajib untuk *Skill Tags*, *Quick Filters*, *Top Navbar*, *Search Input*, dan *Buttons*).
* **Elevation & Borders:**
  * *Default Bento Card:* `border: 1px solid #E5E7EB`, `box-shadow: 0 4px 20px -2px rgba(12, 12, 32, 0.05)`.
  * *Interactive Card Hover:* `transform: translateY(-3px)`, `border-color: #D89201`, `box-shadow: 0 12px 24px -4px rgba(216, 146, 1, 0.14)`, transisi `200ms cubic-bezier(0.16, 1, 0.3, 1)`.

---

## 4. Core Component Specifications (Atomic Design)

### 4.1. Bento Top Navigation Bar (`<nav>`)
Mengadopsi persis struktur header pada gambar referensi:
* **Container:** Bentuk kapsul/persegi panjang membulat (`border-radius: 20px`), latar `#F3F4F6`, `padding: 12px 24px`, *sticky* di bagian atas dengan `top: 16px`.
* **Left Section:** Ikon piala/podium lingkaran hitam + Teks `SOBATPODIUM` (`Poppins Bold`, `18px`, `#0C0C20`).
* **Center Links:** `Dashboard`, `Aggregator Lomba`, `Matchmaking`, `Inbox` (Item aktif menggunakan indikator titik `#D89201` dan `font-weight: 600`).
* **Right Section:**
  * *Inline Search Input:* Latar `#FFFFFF`, `border-radius: 999px`, `height: 40px`, placeholder `"Cari lomba atau skill..."`.
  * *Primary Action Pill:* Tombol `#0C0C20` (hover `#D89201` dengan teks `#0C0C20`), teks `"Cari Tim Sekarang"`, `border-radius: 999px`.
  * *Bento Quick Switcher / Profile Avatar:* Avatar pengguna dengan titik status hijau (`#10B981`).

### 4.2. Bento Card Header Pattern (Signature Reference Style)
Setiap kartu Bento memiliki pola *header* konsisten seperti pada gambar referensi:
* **Top-Left Category Pill:** Kapsul kecil (`padding: 6px 14px`, `border-radius: 999px`). Varian Gelap (`bg: #0C0C20`, `text: #FFFFFF`) atau Varian Terang (`bg: #FFFFFF`, `text: #0C0C20`, `border: 1px solid #E5E7EB`).
* **Top-Right Action Icon:** Tombol ikon panah diagonal (`↗`) berukuran `36px x 36px` (`border-radius: 999px`) yang berputar `45deg` ke kanan saat kartu di-*hover*.

### 4.3. Competition Card (`<article>` - High-Urgency Aggregator)
* **Visual Structure:**
  * Bagian atas menampilkan *Category Pill* (cth: `UI/UX Design`, `Hackathon`, `Business Case`) dan **Countdown Timer Pill**.
  * Bagian tengah menampilkan judul lomba (`heading-3`), penyelenggara (cth: *Kemendikbudristek / IEEE*), dan *badge* tingkat lomba (*Nasional / Internasional*).
  * Bagian bawah menampilkan kebutuhan peran tim (cth: `Butuh: 1 Hipster, 1 Hacker`) dan tombol aksi `"Lihat & Cari Tim ↗"`.
* **Edge Case Urgency State (FR-3):**
  * **Normal ($\ge 3$ hari):** Latar *Countdown Pill* `#F3F4F6`, teks `#0C0C20` (cth: `⏳ 12 Hari Lagi`).
  * **Urgent ($< 3$ hari):** Latar *Countdown Pill* `#FEE2E2`, border `#DC2626`, teks merah tebal `#DC2626` dengan ikon api/jam berdenyut (cth: `🔥 H-2 Penutupan!`).

### 4.4. Student Matchmaking Card (`<article>` - Visual Validation)
Dirancang untuk mengatasi *Social Anxiety* dan *Free Rider Phobia*:
* **Header Identity:** Foto profil bulat (`56px`), nama lengkap, badge Fakultas/Jurusan (cth: `FIF - Informatika` atau `FIK - DKV`), dan skor bintang **Rapor Kolaborasi** (`⭐ 4.9 (8 Lomba)`).
* **Availability Indicator (FR-4):**
  * Titik hijau solid (`12px x 12px`, `#10B981`) dengan animasi *CSS pulse ring* di sudut kanan bawah foto profil, disertai label teks `"Open to Collaborate"`.
  * Jika status tidak tersedia (sedang penuh / baru menerima undangan), titik berubah menjadi abu-abu `#9CA3AF` (`"In a Team"`).
* **Skill Tags / Pills (Wajib PRD Bab 9):**
  * Maksimal menampilkan 4 *skill* utama pada *card preview* (`border-radius: 999px`, latar **Navajo White `#FEDC8A`**, teks `#0C0C20`, `font-weight: 600`, `font-size: 12px`).
* **Portfolio Trust Bar:** Deretan ikon resmi terverifikasi (`GitHub`, `Behance`, `LinkedIn`, `Dribbble`) yang dapat diklik untuk membuka tab baru.
* **Action Footer:** Tombol penuh `"Undang ke Tim"` (`bg: #D89201`, `text: #0C0C20`, `font-weight: 600`, `border-radius: 12px`, `min-height: 44px`).

### 4.5. Formal Team Invitation Modal (`<dialog>` - US-06)
Menggantikan interaksi DM media sosial yang canggung:
* **Field 1 (Dropdown):** Pilih Lomba Target (mengambil daftar lomba aktif dari `lomba.json`).
* **Field 2 (Radio Pills):** Pilih Peran yang Ditawarkan (`Hacker / Dev`, `Hipster / UI-UX`, `Hustler / Pitch & Biz`, `Researcher`).
* **Field 3 (Template Message):** Pesan otomatis yang sopan namun dapat diedit sedikit (cth: *"Halo Dimas, kami melihat portofolio Behance kamu dan ingin mengundangmu sebagai UI/UX Designer untuk tim GEMASTIK kami."*).
* **Primary CTA:** `"Kirim Undangan Resmi"`.

---

## 5. Page-by-Page Bento Architecture (7 Connected Routes)

Berikut adalah pemetaan 7 halaman wajib spesifikasi UTS ke dalam tata letak **Bento Grid**:

### 1. `/login` & `/signup` — Split Bento Authentication
* **Desktop Layout (2-Column Asymmetric Bento):**
  * **Left Bento (7 Cols - Visual Showcase):** Kartu gelap `#0C0C20` bergaya *CRE8TOPIA* dengan *headline* `"BANGUN TIM IMPIAN, RAIH PODIUM BERSAMA →"`, *avatar stack* mahasiswa berprestasi, dan kartu mengambang *Skill Pills* (`#FEDC8A`) di sudut bawah.
  * **Right Bento (5 Cols - Form Card):** Kartu `#FFFFFF` dengan input Email Kampus/Umum, Password (dengan *toggle show/hide*), dan tombol utama `#D89201`.
* **Edge Case (FR-1):** Validasi sisi klien (*Client-side validation*) tanpa me-refresh halaman. Input yang salah memiliki border `#DC2626` dan pesan *inline error* merah tepat di bawah field (`"Format email tidak valid, gunakan email aktif Anda"`).

### 2. `/dashboard` — Personalized Bento Overview (Exact Reference Layout)
Mengikuti struktur 4 zona utama pada gambar referensi *CRE8TOPIA*:
* **Top Left (Span 5 Cols, 1 Row) — Hero Dark Welcome Card:** Sapaan personal `"SIAP NAIK PODIUM MINGGU INI, DIMAS? →"`, ringkasan status ketersediaan pengguna, avatar rekan satu tim saat ini, dan tombol *notched corner* (`↗`) menuju eksplorasi lomba.
* **Top Center (Span 4 Cols, 1 Row) — Trending Skill Cloud Bento:** Pill kiri atas `"Skill Paling Dicari"`, menampilkan kapsul *tags* bertumpuk (`UI/UX Design`, `Frontend React`, `Financial Modeling`, `Pitch Deck`, `Python AI`). Klik pada kapsul langsung mengarahkan ke `/matchmaking?skill=...`.
* **Right Column (Span 3 Cols, 2 Rows) — Vertical KPI Stats Card:**
  1. `4` — Lomba Tersimpan (Ikon Bookmark)
  2. `2` — Undangan Tim Masuk (Ikon Surat Aktif `#D89201`)
  3. `4.9` — Skor Rapor Kolaborasi (Ikon Medali/Bintang)
  4. `100%` — Komitmen Selesai (Ikon Perisai Anti *Free-Rider*)
* **Bottom Left (Span 3 Cols, 1 Row) — Urgent Deadline Highlight Card:** Latar gradasi hangat `#FEDC8A`, menampilkan lomba tersimpan yang paling mendekati *deadline* (`H-2 GEMASTIK XVII`).
* **Bottom Center-Left (Span 2 Cols, 1 Row) — Quick Availability Card:** Latar `#F3F4F6`, berisi *Toggle Switch* besar `"Open to Collaborate"` dengan lampu indikator hijau berdenyut.
* **Bottom Center (Span 4 Cols, 1 Row) — Matchmaking Spotlight Card:** Menampilkan 2 rekomendasi rekan lintas fakultas yang cocok dengan lomba tersimpan pengguna.
* **Bottom Right (Span 3 Cols, Kecil) — Quick Invite CTA Card:** Latar `#FEDC8A`, teks `"Punya ide lomba tapi belum ada tim? Cari Rekan ↗"`.
* **Edge Case (FR-2 Empty State):** Jika pengguna baru belum menyimpan lomba atau memiliki tim, kartu bawah menampilkan ilustrasi piala kosong dengan tombol CTA `#D89201` `"Eksplor Lomba Sekarang"`.

### 3. `/lomba` — High-Urgency Aggregator Feed (Mading Digital)
* **Top Bento Row:**
  * Kartu Hero Pencarian & Sortir Urgensi (Otomatis diurutkan dari *deadline* terdekat).
  * Baris **Quick Filter Chips** (`Semua`, `🔥 Mendesak < 3 Hari`, `UI/UX & Desain`, `IT & Hackathon`, `Bisnis & KTI`, `Gratis Pendaftaran`).
* **Main Bento Grid (3 Columns pada Desktop):**
  * Menampilkan daftar *Card* Lomba dari `/public/data/lomba.json`.
  * Setiap kartu ke-1 (paling mendesak) dapat menggunakan *Span 2 Columns* dengan highlight khusus agar tidak terlewat oleh mahasiswa maupun pengurus BEM.

### 4. `/lomba/:id` — Competition Detail & Team Finder
* **Bento Layout:**
  * **Main Detail Card (8 Cols):** Poster lomba, deskripsi lengkap, syarat peserta, *timeline* tahapan lomba (berbentuk *horizontal stepper*), dan total hadiah/poin TAK.
  * **Sticky Action Sidebar Bento (4 Cols):**
    * Kartu *Countdown Timer* besar (berubah merah jika $< 3$ hari).
    * Kartu **"Rekomendasi Rekan untuk Lomba Ini"**: Menampilkan 3 mahasiswa yang sedang *Open to Collaborate* dengan *skill* yang relevan dengan kategori lomba tersebut, lengkap dengan tombol `"Undang ke Lomba Ini"`.

### 5. `/matchmaking` — Cross-Faculty Talent Directory
* **Filter Bento Bar:** Search input berdasarkan nama/keahlian, *Dropdown* Fakultas (`Semua Fakultas`, `Informatika`, `Industri Kreatif`, `Ekonomi & Bisnis`, `Teknik`), *Dropdown* Peran (`Hacker`, `Hipster`, `Hustler`), dan *Checkbox* `"Hanya yang Open to Collaborate"`.
* **Directory Grid:** Menampilkan *User Cards* dari `/public/data/users.json` lengkap dengan *Skill Pills* (`#FEDC8A`), link ikon GitHub/Behance/LinkedIn, skor bintang reputasi, dan tombol `"Undang"` yang memicu *Modal Form* undangan formal.

### 6. `/profil/:id` — Portfolio, Availability & Rapor Kolaborasi
* **Bento Identity Card (Left 4 Cols):** Foto profil, indikator titik hijau berdenyut, *Toggle Switch* `"Open to Collaborate"`, bio singkat, fakultas/angkatan, dan tautan portofolio terverifikasi.
  * **Edge Case (FR-4):** Saat pengguna menekan `"Terima"` pada undangan di Inbox, *toggle* `"Open to Collaborate"` otomatis meredup (*disabled state*) dan menampilkan badge `"Sedang Dalam Tim Aktif"`.
* **Skill & Experience Bento (Right Top 8 Cols):** Kumpulan *Skill Pills* (`#FEDC8A`) dan riwayat kompetisi yang pernah diikuti.
* **Rapor Kolaborasi / Peer Review Bento (Right Bottom 8 Cols - US-07):**
  * Ringkasan skor anti-*free rider* (cth: `4.9 / 5.0 dari 12 Rekan Setim`).
  * Daftar kartu ulasan pasca-lomba (Nama pemberi ulasan, nama lomba, rating bintang `#FEC008`, dan testimoni kejujuran kontribusi).
  * Tombol `"Beri Ulasan Kolaborasi"` (membuka form rating bintang 1–5 dan teks ulasan bagi rekan yang baru menyelesaikan lomba bersama).

### 7. `/inbox` — Formal Invitation Management
* **Two-Pane Bento Layout:**
  * **Left List Card (5 Cols):** Tab `"Undangan Masuk (2)"` dan `"Undangan Terkirim (1)"`. Menampilkan daftar kartu ringkas berisi pengirim, nama lomba target, dan peran yang ditawarkan.
  * **Right Detail & Action Card (7 Cols):** Menampilkan rincian undangan formal, profil singkat pengirim (beserta skor Rapor Kolaborasinya agar penerima merasa aman), detail lomba, dan dua tombol aksi tegas:
    * `"Terima & Gabung Tim"` (`bg: #D89201`, otomatis menonaktifkan toggle *Open to Collaborate*).
    * `"Tolak dengan Sopan"` (`bg: #F3F4F6`, memilih alasan singkat seperti *Jadwal Bentrok* atau *Sudah Dapat Tim*).

---

## 6. UI States & Accessibility Checklist (Wajib Spesifikasi UTS)

| Kategori | Spesifikasi Implementasi Front-End |
| :--- | :--- |
| **Loading State (Skeleton)** | Saat `fetch('/data/lomba.json')` atau `fetch('/data/users.json')` sedang berjalan, tampilkan **Bento Skeleton Cards** dengan warna `#F3F4F6` dan animasi *shimmer* (`animate-pulse` di Tailwind) yang meniru bentuk *pill* dan *title* selama minimal `300ms–500ms`. |
| **Error State (Fetch Failed)** | Jika pengambilan data JSON gagal, tampilkan kartu Bento berbingkai `#DC2626` di tengah grid dengan ikon peringatan, pesan jelas (`"Gagal memuat data kompetisi. Periksa koneksi Anda."`), dan tombol `"Coba Lagi"` (`#D89201`). |
| **Empty State** | Jika hasil pencarian filter tidak menemukan lomba/mahasiswa, atau pengguna baru belum memiliki aktivitas di Dashboard/Inbox, tampilkan ilustrasi SVG bertema podium dengan pesan ramah dan tombol *Reset Filter* / *Eksplor Lomba*. |
| **Semantic HTML5** | Wajib menggunakan `<header>`, `<nav>` untuk bar navigasi, `<main>` untuk area grid utama, `<section>` untuk pengelompokan modul Bento, dan `<article>` untuk setiap *Card* Lomba maupun *Card* Profil Mahasiswa. |
| **Keyboard Accessibility (a11y)** | Semua elemen interaktif (`<button>`, `<a>`, `<input>`, *Filter Chips*, *Availability Toggle*) wajib mendukung navigasi tombol `Tab` dengan `focus-visible:outline-2 focus-visible:outline-[#D89201] focus-visible:outline-offset-2`. |

---

## 7. Google Stitch Ready-to-Use Prompts (Berdasarkan `stitch-prompt-generator.md`)

Gunakan *prompt* di bawah ini secara berurutan (satu layar per generasi) di **Google Stitch** untuk menghasilkan desain UI *High-Fidelity* yang konsisten dengan referensi *Bento Grid* dan PRD **SobatPodium**:

### 7.1. Stitch Prompt: `/dashboard` (Bento Overview Screen)
```text
Web application dashboard screen for "SobatPodium", a student competition aggregator and cross-faculty team matchmaking platform aimed at ambitious university students.
Purpose: give logged-in students a scannable Bento Grid overview of urgent saved competitions, team invitations, skill matchmaking, and reputation metrics.
Layout (top to bottom): floating rounded pill navigation bar (#F3F4F6) with "SOBATPODIUM" logo, links (Dashboard, Lomba, Matchmaking, Inbox), white pill search bar, and dark CTA button "Cari Tim"; main 12-column asymmetric Bento Grid containing: (1) large dark hero card (#0C0C20) on top-left with bold white headline "SIAP NAIK PODIUM, DIMAS? ->", avatar stack of "+2k Active Students", and top-right notched circular arrow button; (2) top-center Bento card with "Trending Skills" pill and clustered capsule tags (UI/UX Design, React.js, Business Case, Python, Copywriting); (3) tall right-side vertical KPI pillar card stacking 4 metrics (4 Lomba Tersimpan, 2 Undangan Masuk, 4.9 Skor Reputasi, 98% Komitmen Tim) with circular icons; (4) bottom row of 3 modular Bento cards showing an urgent H-2 competition alert ("GEMASTIK XVII"), an "Open to Collaborate" green pulsing toggle card, and a recommended teammate spotlight card with a warm "Cari Rekan" CTA block.
Style: modular Bento Grid aesthetic inspired by modern creative agencies, clean white canvas (#FFFFFF), soft surface cards (#F3F4F6), primary Goldenrod accent (#D89201), Amber hover highlights (#FEC008), Navajo White skill pills (#FEDC8A), and deep dark contrast (#0C0C20), Poppins geometric sans-serif typography, 20px-24px rounded card corners, 999px capsule tags, generous whitespace.
States and details: include a pulsing green availability dot (#10B981) next to user avatars and a red urgent countdown badge (#DC2626) for deadlines under 3 days.
Accessibility: WCAG AA 4.5:1 minimum text contrast, 48px minimum click targets, clear focus rings.
```

### 7.2. Stitch Prompt: `/lomba` (High-Urgency Competition Aggregator)
```text
Web application competition aggregator feed screen for "SobatPodium" aimed at university students and student organization staff.
Purpose: help users discover academic competitions sorted strictly by nearest deadline without information clutter.
Layout (top to bottom): sticky pill top navigation bar; compact Bento header row combining a dark focal banner ("EKSPLOR KOMPETISI TANPA NOISE") and an interactive row of capsule Quick Filter Chips (Semua, Mendesak < 3 Hari, UI/UX Design, Hackathon, Business Case, Nasional); 3-column Bento Grid of Competition Cards where each card displays a top-left category pill, a top-right countdown timer badge, competition title, organizer name, needed team roles ("Butuh: 1 Hipster, 1 Hacker"), and a bottom action bar with "Cari Rekan Tim" button.
Content: realistic Indonesian university competitions ("GEMASTIK XVII Cabang UX Design - H-2 Penutupan!", "LIDM Divisi Inovasi Digital - 8 Hari Lagi", "UI/UX National Challenge ITB - 14 Hari Lagi").
Style: Bento Grid card layout, background #FFFFFF, card surface #F3F4F6 and #FFFFFF with subtle 1px borders, Goldenrod (#D89201) primary buttons, Navajo White (#FEDC8A) role pills, Urgent Red (#DC2626) countdown badge on cards with <3 days remaining, Poppins typography, 16px card border radius.
States and details: include skeleton loading card preview for async fetch state and hover elevation on cards.
Accessibility: high contrast text (#0C0C20) on all yellow/amber badges, keyboard navigable filter chips.
```

### 7.3. Stitch Prompt: `/matchmaking` & Formal Invite Modal
```text
Web application talent directory and team matchmaking screen for "SobatPodium" aimed at students looking for cross-faculty teammates.
Purpose: enable a student to filter peers by specific skills and send a structured formal team invitation in under 3 minutes.
Layout (top to bottom): top pill navigation bar; horizontal Bento filter bar with keyword search input, Faculty dropdown ("Semua Fakultas", "Informatika", "DKV", "Bisnis"), Role filter chips (Hacker, Hipster, Hustler), and "Open to Collaborate Only" toggle; 3-column Bento Grid of Student Profile Cards. Each card includes a circular photo with a glowing green availability dot ("Open to Collaborate"), student name, faculty badge, Collaboration Report rating ("4.9 Star - Anti Free Rider"), capsule Skill Tags in Navajo White (#FEDC8A), verified portfolio icon links (GitHub, Behance, LinkedIn), and a prominent Goldenrod (#D89201) "Undang ke Tim" button. Also display an active overlay Modal Dialog titled "Undangan Kolaborasi Formal" containing a competition selector dropdown, role selection pills, pre-filled polite invitation template, and "Kirim Undangan" CTA.
Style: clean Bento Grid, #FFFFFF canvas, #0C0C20 dark text, #D89201 primary CTA, #FEDC8A capsule skill pills (border-radius 999px), Poppins font, 16px card radius.
Accessibility: 48px touch targets, accessible form labels inside the invitation modal, high-contrast status indicators.
```

### 7.4. Stitch Prompt: `/profil/:id` (Portfolio & Rapor Kolaborasi)
```text
Web application student public profile and peer-review reputation screen for "SobatPodium".
Purpose: build trust and prevent "free riders" by showcasing verified portfolio links, skill tags, availability status, and post-competition peer reviews ("Rapor Kolaborasi").
Layout (top to bottom): top pill navigation bar; asymmetric 12-column Bento layout: Left 4-column Profile Identity Bento Card with large avatar, pulsing green dot, interactive toggle switch "Open to Collaborate", student name ("Dimas Pratama - DKV"), bio, and external portfolio buttons (Behance, GitHub, LinkedIn); Right top 8-column Bento Card displaying capsule Skill Tags (#FEDC8A) and past competition achievements; Right bottom 8-column "Rapor Kolaborasi (Peer Review)" Bento section featuring an overall trust score card (4.9/5.0 from 8 teammates, 100% Task Completion) and individual review cards with 1-5 Amber stars (#FEC008), reviewer name, competition name, and written feedback, plus an "Isi Rapor Kolaborasi" button.
Style: Bento Grid architecture, #FFFFFF and #F3F4F6 surfaces, dark accent card (#0C0C20) for trust score summary, Goldenrod (#D89201) and Navajo White (#FEDC8A) pills, Poppins typography, 20px border radius.
States and details: show how the "Open to Collaborate" toggle looks in both active green state and auto-disabled muted state when already in a team.
Accessibility: clear visual hierarchy, semantic sectioning, minimum 4.5:1 contrast ratio.
```

---

## 8. Front-End Folder & Component Mapping (Panduan Implementasi UTS)

Agar spesifikasi desain ini selaras dengan syarat teknis UTS (Bab 8 PRD), struktur komponen kode disarankan mengikuti pemetaan berikut:

```text
/public
  └── /data
       ├── lomba.json          # Mock API daftar kompetisi + tanggal deadline
       ├── users.json          # Mock API profil mahasiswa + skill tags + rapor kolaborasi
       └── invitations.json    # Mock API daftar undangan masuk/keluar
/src
  ├── /components
  │    ├── /layout
  │    │    ├── BentoNavbar.jsx        # Pill Navbar sesuai referensi CRE8TOPIA
  │    │    └── BentoContainer.jsx     # Wrapper 12-Column CSS Grid
  │    ├── /bento
  │    │    ├── HeroDarkCard.jsx       # Kartu gelap #0C0C20 dengan notched corner arrow
  │    │    ├── SkillCloudCard.jsx     # Kartu tumpukan kapsul #FEDC8A
  │    │    ├── KpiPillarCard.jsx      # Kolom vertikal 4 metrik statistik
  │    │    ├── LombaCard.jsx          # Card lomba + logika countdown < 3 hari merah
  │    │    └── UserMatchCard.jsx      # Card mahasiswa + titik hijau + ikon portofolio
  │    ├── /modals
  │    │    ├── InviteTeamModal.jsx    # Form undangan formal (US-06)
  │    │    └── PeerReviewModal.jsx    # Form bintang 1-5 Rapor Kolaborasi (US-07)
  │    └── /states
  │         ├── BentoSkeleton.jsx      # Loading state saat fetch JSON
  │         ├── EmptyStateCard.jsx     # Empty state ilustrasi + CTA
  │         └── ErrorStateCard.jsx     # Error state jika fetch gagal
  └── /pages
       ├── AuthPage.jsx        # /login & /signup (FR-1 inline validation)
       ├── DashboardPage.jsx   # /dashboard (FR-2 personalized overview)
       ├── LombaFeedPage.jsx   # /lomba (FR-3 high-urgency aggregator)
       ├── LombaDetailPage.jsx # /lomba/:id
       ├── MatchmakingPage.jsx # /matchmaking
       ├── ProfilePage.jsx     # /profil/:id (FR-4 availability toggle & peer review)
       └── InboxPage.jsx       # /inbox (Terima/Tolak undangan)
```