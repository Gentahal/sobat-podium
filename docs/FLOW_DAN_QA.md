# 🧭 Flow End-to-End & Laporan QA — SobatPodium (Web)

Dokumen ini memetakan seluruh alur pengguna SobatPodium dari awal sampai akhir (front end `sobat-podium` ↔ back end `be-web-sobat-podium`), lalu mencatat hasil QA untuk setiap alur.

- **Tanggal QA:** 7 Desember 2026
- **Lingkungan:** FE Next.js 16 (`http://localhost:3000`) → proxy `/api/*` → BE NestJS (`http://localhost:3001/api`), database demo hasil seeder
- **Metode:** (1) QA API otomatis dengan script [`docs/qa/api-qa.mjs`](qa/api-qa.mjs), (2) QA UI manual di browser (desktop 1024px & mobile 390px)
- **Hasil ringkas:** API **101/101 PASS** · UI **44/44 PASS** setelah perbaikan · **9 bug/temuan diperbaiki** (lihat §5)

---

## 1. Aktor & Peta Halaman

| Aktor | Akun demo (password `password123`) | Hak akses |
| --- | --- | --- |
| Tamu (belum login) | – | Lihat daftar & detail lomba, profil publik, login/daftar |
| Mahasiswa (`student`) | `dimas@`, `raka@`, `nadia@`, `bima@student.ac.id` | Semua fitur kolaborasi |
| Pengurus Organisasi (`organizer`) | `sarah@student.ac.id` | Semua fitur mahasiswa + Kelola Lomba |

| Rute FE | Halaman | Akses | Endpoint BE utama |
| --- | --- | --- | --- |
| `/login`, `/signup` | Autentikasi | Publik | `POST /auth/login`, `POST /auth/signup` |
| `/dashboard` | Overview | Login | `GET /dashboard`, `GET /profil/me`, `GET /matchmaking`, `GET /reviews/teammates` |
| `/competition` | Aggregator / Mading Digital | Publik | `GET /lomba`, `GET /lomba/categories` |
| `/competition/[id]` | Detail & Cari Rekan | Publik (rekomendasi: login) | `GET /lomba/:id`, `GET /lomba/:id/recommendations`, `POST/DELETE /lomba/:id/save` |
| `/competition/tersimpan` | Lomba Tersimpan | Login | `GET /lomba/saved`, `DELETE /lomba/:id/save` |
| `/competition/kelola` | Kelola Lomba | Organizer | `POST/PATCH/DELETE /lomba` |
| `/matchmaking` | Direktori Mahasiswa | Login | `GET /matchmaking`, `GET /matchmaking/filters` |
| `/buat-tim` | Ruang Rekrutmen | Login | `GET /invitations/form-options`, `GET /lomba/:id/recommendations`, `POST /invitations` |
| `/inbox` | Undangan & Rapor | Login | `GET /inbox`, `PATCH /invitations/:id/respond`, `DELETE /invitations/:id`, `GET /reviews/teammates`, `POST /reviews` |
| `/profil` | Profil Saya | Login | `GET /profil/me`, `GET /reviews/user/:id`, `PATCH /profil/me/availability`, `POST /auth/logout(-all)` |
| `/profil/[id]` | Profil Publik | Publik | `GET /profil/:id`, `GET /reviews/user/:id` |
| `/profil/edit` | Kustomisasi Profil | Login | `PATCH /profil/me`, `PUT /profil/me/skills`, `PUT /profil/me/portfolio` |

---

## 2. Flow Besar (Awal → Akhir)

```mermaid
flowchart TD
    A([Pengunjung]) --> B{Sudah punya akun?}
    B -- Belum --> C["/signup<br/>validasi inline FR-1"]
    B -- Sudah --> D["/login<br/>validasi inline FR-1"]
    C --> E["/dashboard"]
    D --> E
    E -->|User baru: Empty State FR-2| F["/competition<br/>Mading Digital"]
    E --> F
    F -->|"Filter chip, skill, pagination, countdown merah FR-3"| G["/competition/:id"]
    G -->|Simpan Lomba| H["/competition/tersimpan"]
    G -->|Buat Tim| I["/buat-tim"]
    G -->|Undang ke Tim| J[[Modal Undangan Formal]]
    E --> K["/matchmaking"]
    K -->|Lihat Profil| L["/profil/:id"]
    K -->|Undang ke Tim| J
    L -->|Undang ke Tim| J
    I -->|Undang Instan| J
    J -->|POST /invitations| M["/inbox penerima"]
    M -->|Tolak| N[Undangan ditolak]
    M -->|Terima| O[Tim terbentuk<br/>Open to Collaborate dikunci FR-4]
    O --> P{Deadline lomba lewat?}
    P -- Belum --> Q[Rapor belum bisa diisi]
    P -- Sudah --> R["/inbox tab Menunggu Rapor"]
    R -->|POST /reviews| S[Rapor Kolaborasi tampil<br/>di /profil/:id + reputasi diperbarui]
    E --> T["/profil → /profil/edit"]
    T --> U[Keluar / Keluar dari Semua Perangkat]
    U --> D
```

### 2.1. Siklus sesi (token)

```mermaid
sequenceDiagram
    participant UI as Halaman FE
    participant API as lib/api.js
    participant BE as Backend
    UI->>API: request (Bearer accessToken)
    API->>BE: GET /dashboard
    BE-->>API: 401 (token kedaluwarsa)
    API->>BE: POST /auth/refresh {refreshToken}
    BE-->>API: accessToken + refreshToken BARU
    API->>BE: ulangi GET /dashboard
    BE-->>API: 200
    API-->>UI: data
    Note over API: Jika refresh juga 401 → hapus sesi → /login?next=halaman-asal
```

---

## 3. Detail Flow per Modul

### F1 — Autentikasi (US-01, FR-1)
1. Tamu membuka halaman yang wajib login → otomatis diarahkan ke `/login?next=<halaman>`.
2. **Signup:** isi nama, email, fakultas, prodi, peran (Hipster/Hacker/Hustler), skill (maks 5), tautan portofolio (opsional), password (min 8, huruf + angka), toggle Open to Collaborate.
   - Validasi klien menampilkan **pesan merah di bawah field** tanpa refresh.
   - Tautan portofolio dicek domainnya (github.com / behance.net / linkedin.com).
   - Sukses → token disimpan → `/dashboard`.
3. **Login:** email + password → validasi inline → error server (mis. "Email atau password salah") di kotak atas → sukses kembali ke `next` atau `/dashboard`.
4. Sesi diperpanjang otomatis dengan refresh token (lihat §2.1).
5. **Logout** (`/profil` → Keamanan Akun): "Keluar" mencabut refresh token perangkat ini; "Keluar dari Semua Perangkat" mencabut semua sesi.

### F2 — Dashboard (US-02, FR-2)
1. Menampilkan nama, fakultas, status Open to Collaborate, jumlah tim aktif.
2. Metrik: lomba tersimpan (klik → `/competition/tersimpan`), undangan masuk, skor reputasi, jumlah rapor diterima.
3. Kartu undangan terbaru (Terima/Tolak langsung), lomba mendesak/tersimpan, rekomendasi rekan (Undang ke Tim), CTA Rapor Kolaborasi.
4. **User baru** tanpa lomba tersimpan/undangan/tim → kartu Empty State + tombol "Eksplor Lomba Sekarang".

### F3 — Aggregator Lomba (US-03, FR-3)
1. Hero menampilkan lomba dengan deadline terdekat.
2. Chip filter: Semua, Mendesak < 3 Hari, dan kategori dari API (dengan jumlah).
3. Klik skill di sidebar → pencarian lomba berdasarkan skill; bisa dikombinasikan dengan chip.
4. Kartu lomba: badge countdown **merah** bila < 3 hari, pagination 4 kartu per halaman.
5. Detail lomba: deskripsi, persyaratan, skill, hadiah, timeline (publikasi → deadline → rapor), tombol Simpan, Salin Tautan, Buat Tim, dan daftar mahasiswa rekomendasi (login).

### F4 — Bookmark Lomba
Detail → "Simpan Lomba" → tombol berubah "Tersimpan" → muncul di `/competition/tersimpan` (aktif & sudah ditutup dipisah) → "Hapus dari Tersimpan".

### F5 — Kelola Lomba (Organizer)
1. Organizer membuka `/competition/kelola` (tombol "Kelola Lomba" hanya muncul untuk organizer; mahasiswa yang membuka URL ini melihat pesan akses khusus organizer).
2. **Tambah**: form lengkap, error validasi server tampil inline per field (deadline harus di masa depan, min ≤ maks anggota, URL http/https).
3. **Ubah**: form terisi data lama → simpan.
4. **Hapus**: konfirmasi → ditolak dengan pesan jelas bila lomba sudah selesai atau sudah punya tim.

### F6 — Matchmaking (US-05)
1. Pencarian (debounce 400 ms) nama/jurusan/bio/skill, dropdown fakultas dari API, chip peran Hacker/Hipster/Hustler, chip skill dari API, toggle "Hanya Open to Collaborate".
2. Urutkan: Rekomendasi Terbaik (urutan server), Rating Tertinggi, Nama A–Z. Pagination server.
3. Kartu: status Open/Not Available, rating, peran & skill, jumlah tautan portofolio, **Undang ke Tim** (disabled bila tidak tersedia), Lihat Profil.

### F7 — Profil & Availability (US-04, FR-4)
1. `/profil`: identitas, skill, kelengkapan profil, rapor reputasi + breakdown bintang, portofolio, riwayat kolaborasi (aktif & selesai, dengan rekan setim), ulasan rekan, keamanan akun.
2. Toggle Open to Collaborate (titik hijau/abu). Setelah menerima undangan, toggle **terkunci & diredupkan** sampai lomba timnya selesai.
3. `/profil/[id]`: versi publik (tanpa email/NIM) + tombol "Undang ke Tim".
4. `/profil/edit`: data diri, peran, skill tags (Enter untuk menambah, klik untuk menghapus), tautan portofolio (validasi domain sebelum menyimpan).

### F8 — Undangan Formal & Inbox (US-06)
1. Pengirim membuka modal Undangan (dari Matchmaking, Detail Lomba, Profil Publik, Dashboard, atau Undang Instan di Buat Tim) → pilih lomba aktif, peran, template pesan → kirim.
2. Penerima melihat undangan di Inbox (badge di Navbar) → **Terima & Gabung** atau **Tolak Sopan**. Filter status: Semua/Menunggu/Diterima/Ditolak.
3. Pengirim dapat **Batalkan Undangan** yang masih menunggu di tab Undangan Terkirim.
4. Aturan bisnis yang dijaga BE dan ditampilkan sebagai pesan di modal: tidak bisa mengundang diri sendiri, penerima harus Open to Collaborate, tidak boleh undangan ganda, satu orang hanya satu tim per lomba, tim tidak boleh melebihi `teamSizeMax`.

### F9 — Rapor Kolaborasi / Peer Review (US-07)
1. Setelah deadline lomba tim lewat, rekan setim muncul di Inbox → tab **Menunggu Rapor** (sebelum itu: label "Lomba Masih Berjalan").
2. Isi rating 1–5, peran rekan, ulasan (min 5 karakter) → simpan → status "✓ Sudah Dinilai".
3. Ulasan tampil di profil publik rekan; skor reputasi dihitung ulang otomatis.

---

## 4. Hasil QA

### 4.1. QA UI (browser)

| ID | Flow | Skenario | Hasil |
| --- | --- | --- | --- |
| UI-01 | Auth | Buka `/dashboard` tanpa login → diarahkan ke `/login?next=%2Fdashboard` | ✅ |
| UI-02 | Auth | Login: email format salah & password kosong → pesan merah di bawah masing-masing field | ✅ (setelah perbaikan B1) |
| UI-03 | Auth | Login password salah → "Email atau password salah" | ✅ |
| UI-04 | Auth | Login sukses → kembali ke halaman `next` | ✅ |
| UI-05 | Auth | Signup kosong (form tidak lagi terisi data dummy) → 4 pesan inline (nama, email, prodi, password) | ✅ (setelah perbaikan B1, B9) |
| UI-06 | Auth | Signup dengan GitHub domain salah → "Tautan harus dari domain github.com" | ✅ |
| UI-07 | Auth | Signup valid → masuk Dashboard | ✅ |
| UI-08 | Auth | Access token rusak → refresh otomatis (1× `/auth/refresh`) dan halaman tetap termuat | ✅ |
| UI-09 | Auth | Keluar → token dihapus, kembali ke `/login` | ✅ |
| UI-10 | Auth | Keluar dari Semua Perangkat → refresh token lama ditolak (401) | ✅ |
| UI-11 | Dashboard | User baru → Empty State + CTA "Eksplor Lomba Sekarang" (FR-2) | ✅ |
| UI-12 | Dashboard | Metrik, undangan terbaru, lomba mendesak, rekomendasi rekan dari API | ✅ |
| UI-13 | Lomba | Hero = lomba deadline terdekat; badge "Sisa 2 Hari!" merah (FR-3) | ✅ |
| UI-14 | Lomba | Chip "Mendesak < 3 Hari" → hanya lomba mendesak | ✅ |
| UI-15 | Lomba | Klik skill "Figma" → pencarian dikombinasikan dengan chip | ✅ |
| UI-16 | Lomba | Kategori chip dinamis dari API beserta jumlahnya | ✅ |
| UI-17 | Detail | Detail lomba memuat data, skill, persyaratan, timeline | ✅ |
| UI-18 | Detail | Simpan Lomba → "Tersimpan" → tampil di Lomba Tersimpan | ✅ |
| UI-19 | Detail | Navigasi antarhalaman dari detail lomba | ✅ (setelah perbaikan B6) |
| UI-20 | Organizer | Tambah lomba dengan URL `ftp://` → error inline dari BE | ✅ |
| UI-21 | Organizer | Tambah lomba valid → pesan sukses & muncul di daftar | ✅ |
| UI-22 | Organizer | Ubah lomba → form terisi data lama → tersimpan | ✅ |
| UI-23 | Organizer | Hapus lomba yang sudah punya tim → "tidak dapat dihapus" | ✅ |
| UI-24 | Organizer | Hero Kelola Lomba tidak bergeser saat tombol di dalamnya fokus | ✅ (setelah perbaikan B3) |
| UI-25 | Matchmaking | Pencarian "QA" (debounce) → hasil sesuai | ✅ |
| UI-26 | Matchmaking | Mahasiswa yang terkunci FR-4 → tombol "Sedang Tidak Tersedia" (disabled) | ✅ |
| UI-27 | Undangan | Undang ke lomba di mana penerima sudah punya tim → pesan error di modal | ✅ |
| UI-28 | Undangan | Kirim undangan valid → "Undangan Terkirim ✓" | ✅ |
| UI-29 | Undangan | Modal tertutup dengan tombol Escape | ✅ (setelah perbaikan B7) |
| UI-30 | Inbox | Terima undangan → kartu "Diterima & Bergabung" + pesan FR-4 | ✅ |
| UI-31 | Inbox | Setelah menerima: toggle Open to Collaborate terkunci & diredupkan (Inbox, Dashboard, Profil) | ✅ (setelah perbaikan B4) |
| UI-32 | Inbox | Tolak undangan → status "Ditolak" | ✅ |
| UI-33 | Inbox | Batalkan undangan terkirim → hilang dari daftar | ✅ |
| UI-34 | Inbox | Status undangan terkirim berbahasa Indonesia (Menunggu/Diterima/Ditolak) | ✅ (setelah perbaikan B8) |
| UI-35 | Rapor | Ulasan < 5 karakter → "Ulasan minimal 5 karakter." | ✅ |
| UI-36 | Rapor | Kirim rapor → "Sudah Dinilai", counter Menunggu Rapor berkurang | ✅ |
| UI-37 | Rapor | Ulasan tampil di profil publik rekan & reputasi diperbarui | ✅ |
| UI-38 | Profil | Edit profil: domain Behance salah ditolak **sebelum** ada data tersimpan | ✅ (setelah perbaikan B5) |
| UI-39 | Profil | Edit profil valid (bio, NIM, skill baru, Behance) → tersimpan & tampil di `/profil` | ✅ |
| UI-40 | Buat Tim | `?competitionId=` dari detail lomba terpilih otomatis | ✅ |
| UI-41 | Buat Tim | Undang Instan → pesan dipersonalisasi nama kandidat & peran dari slot | ✅ |
| UI-42 | Responsif | 390px: tidak ada overflow horizontal (Lomba, Inbox, Matchmaking, Dashboard) | ✅ |
| UI-43 | Responsif | 390px: menu navigasi tersedia lewat tombol hamburger | ✅ (setelah perbaikan B2) |
| UI-44 | Umum | Tidak ada error konsol baru di semua halaman yang diuji | ✅ |

### 4.2. QA API (otomatis)

Jalankan ulang kapan saja (backend harus berjalan):

```bash
node docs/qa/api-qa.mjs
```

Hasil 7 Desember 2026: **101 kasus, 101 PASS, 0 FAIL**.

| ID | Flow | Skenario | Hasil |
| --- | --- | --- | --- |
| F1-01 | Auth | Signup data tidak valid → 400 + errors per field | ✅ PASS |
| F1-02 | Auth | Signup akun baru → 201 + accessToken & refreshToken | ✅ PASS |
| F1-03 | Auth | Skill duplikat dibersihkan saat signup | ✅ PASS |
| F1-04 | Auth | Respons signup tidak membocorkan password | ✅ PASS |
| F1-05 | Auth | Signup email sudah terdaftar (beda huruf besar) → 409 | ✅ PASS |
| F1-06 | Auth | Login password salah → 401 | ✅ PASS |
| F1-07 | Auth | Login benar → 200 + token | ✅ PASS |
| F1-08 | Auth | GET /auth/me mengembalikan user dari token | ✅ PASS |
| F1-09 | Auth | Endpoint login tanpa token → 401 | ✅ PASS |
| F1-10 | Auth | Token palsu → 401 | ✅ PASS |
| F1-11 | Auth | Refresh token → token baru (rotasi) | ✅ PASS |
| F1-12 | Auth | Refresh token lama dipakai ulang → 401 (deteksi pencurian) | ✅ PASS |
| F1-13 | Auth | Setelah reuse, seluruh sesi turunan ikut dicabut → 401 | ✅ PASS |
| F2-01 | Dashboard | Dashboard user baru → 200 | ✅ PASS |
| F2-02 | Dashboard | FR-2: user baru mendapat emptyState.isEmpty = true + CTA | ✅ PASS |
| F2-03 | Dashboard | Dashboard tanpa login → 401 | ✅ PASS |
| F3-01 | Lomba | GET /lomba publik → { data, meta } | ✅ PASS |
| F3-02 | Lomba | Feed diurutkan dari deadline terdekat | ✅ PASS |
| F3-03 | Lomba | Lomba kedaluwarsa disembunyikan secara default | ✅ PASS |
| F3-04 | Lomba | FR-3: urgencyColor merah bila < 3 hari, goldenrod bila normal | ✅ PASS |
| F3-05 | Lomba | includeExpired=true menampilkan lomba lewat deadline (gray) | ✅ PASS |
| F3-06 | Lomba | GET /lomba/categories berisi chip 'Semua' | ✅ PASS |
| F3-07 | Lomba | Filter kategori "Business Case" | ✅ PASS |
| F3-08 | Lomba | Filter urgentOnly hanya lomba < 3 hari | ✅ PASS |
| F3-09 | Lomba | Pagination limit=1 | ✅ PASS |
| F3-10 | Lomba | Pencarian tanpa hasil → data kosong | ✅ PASS |
| F3-11 | Lomba | Detail lomba publik | ✅ PASS |
| F3-12 | Lomba | Detail lomba tidak ada → 404 | ✅ PASS |
| F3-13 | Lomba | Rekomendasi rekan tim (login) tidak memuat diri sendiri | ✅ PASS |
| F3-14 | Lomba | Rekomendasi tanpa login → 401 | ✅ PASS |
| F4-01 | Bookmark | Simpan lomba | ✅ PASS |
| F4-02 | Bookmark | Simpan dua kali tetap sukses (idempoten) | ✅ PASS |
| F4-03 | Bookmark | Detail lomba dengan token → isSaved = true | ✅ PASS |
| F4-04 | Bookmark | GET /lomba/saved berisi lomba tadi | ✅ PASS |
| F4-05 | Bookmark | Dashboard: savedCompetitionsCount bertambah & emptyState hilang | ✅ PASS |
| F4-06 | Bookmark | Hapus dari tersimpan | ✅ PASS |
| F5-01 | Organizer | Mahasiswa membuat lomba → 403 | ✅ PASS |
| F5-02 | Organizer | Login akun organizer demo (sarah) | ✅ PASS |
| F5-03 | Organizer | Deadline di masa lalu → 400 | ✅ PASS |
| F5-04 | Organizer | teamSizeMin > teamSizeMax → 400 | ✅ PASS |
| F5-05 | Organizer | URL bukan http/https → 400 | ✅ PASS |
| F5-06 | Organizer | Organizer menambah lomba → 201 | ✅ PASS |
| F5-07 | Organizer | Organizer mengubah lomba → 200 | ✅ PASS |
| F5-08 | Organizer | Mahasiswa mengubah lomba → 403 | ✅ PASS |
| F5-09 | Organizer | Hapus lomba tanpa tim → 200 | ✅ PASS |
| F6-01 | Matchmaking | GET /matchmaking → { data, meta } | ✅ PASS |
| F6-02 | Matchmaking | User login tidak tampil di hasil | ✅ PASS |
| F6-03 | Matchmaking | Privasi: email & NIM tidak disertakan | ✅ PASS |
| F6-04 | Matchmaking | Open to Collaborate diurutkan lebih dulu | ✅ PASS |
| F6-05 | Matchmaking | Filter skill=Figma | ✅ PASS |
| F6-06 | Matchmaking | Filter role=Hipster | ✅ PASS |
| F6-07 | Matchmaking | Filter fakultas (cocok sebagian) FIK | ✅ PASS |
| F6-08 | Matchmaking | Pencarian nama | ✅ PASS |
| F6-09 | Matchmaking | Opsi dropdown filter (fakultas, skill, roleGroups) | ✅ PASS |
| F6-10 | Matchmaking | Matchmaking tanpa login → 401 | ✅ PASS |
| F7-01 | Profil | Profil publik tanpa login (tanpa email/NIM) | ✅ PASS |
| F7-02 | Profil | Profil saya memuat email (isSelf) | ✅ PASS |
| F7-03 | Profil | Profil tidak ada → 404 | ✅ PASS |
| F7-04 | Profil | Ubah profil (bio, NIM) | ✅ PASS |
| F7-05 | Profil | Bio > 500 karakter → 400 | ✅ PASS |
| F7-06 | Profil | Skill kosong → 400 (min 1) | ✅ PASS |
| F7-07 | Profil | Ubah skill tags | ✅ PASS |
| F7-08 | Profil | NFR Visual Validation: github bukan github.com → 400 | ✅ PASS |
| F7-09 | Profil | Simpan tautan portofolio valid | ✅ PASS |
| F7-10 | Profil | Toggle Open to Collaborate → false | ✅ PASS |
| F7-11 | Profil | Toggle Open to Collaborate → true | ✅ PASS |
| F8-01 | Undangan | Opsi modal Undang: lomba aktif + template | ✅ PASS |
| F8-02 | Undangan | Mengundang diri sendiri → 400 | ✅ PASS |
| F8-03 | Undangan | Pesan < 5 karakter → 400 | ✅ PASS |
| F8-04 | Undangan | Penerima tidak ditemukan → 404 | ✅ PASS |
| F8-05 | Undangan | Kirim undangan formal → 201 | ✅ PASS |
| F8-06 | Undangan | Undangan pending ganda → 409 | ✅ PASS |
| F8-07 | Undangan | Inbox penerima berisi undangan masuk + summary | ✅ PASS |
| F8-08 | Undangan | Filter inbox status=accepted (belum ada) | ✅ PASS |
| F8-09 | Undangan | Status filter tidak valid → 400 | ✅ PASS |
| F8-10 | Undangan | Pengirim mencoba merespon undangannya sendiri → 403 | ✅ PASS |
| F8-11 | Undangan | Penerima mencoba membatalkan → 403 | ✅ PASS |
| F8-12 | Undangan | Pengirim membatalkan undangan pending → 200 | ✅ PASS |
| F8-13 | Undangan | Penerima menolak undangan | ✅ PASS |
| F8-14 | Undangan | Merespon undangan yang sudah direspon → 409 | ✅ PASS |
| F8-15 | Undangan | Undang ulang setelah ditolak → 201 | ✅ PASS |
| F8-16 | Undangan | Penerima menerima undangan → tim terbentuk | ✅ PASS |
| F8-17 | Undangan | FR-4: Open to Collaborate penerima otomatis false & terkunci | ✅ PASS |
| F8-18 | Undangan | FR-4: mengaktifkan kembali saat terkunci → 409 | ✅ PASS |
| F8-20 | Undangan | Ketua: activeCollaborations berisi lomba QA & anggota | ✅ PASS |
| F8-21 | Undangan | Tim sudah penuh (teamSizeMax) → 409 | ✅ PASS |
| F8-22 | Undangan | Anggota tim mengundang di lomba yang sama → ditolak | ✅ PASS |
| F8-23 | Organizer | Hapus lomba yang sudah punya tim → 409 | ✅ PASS |
| F8-24 | Dashboard | Dashboard anggota: activeTeamsCount = 1 & availabilityLocked | ✅ PASS |
| F9-01 | Rapor | Rekan setim muncul, canReview=false karena lomba belum selesai | ✅ PASS |
| F9-02 | Rapor | Menilai sebelum lomba selesai → 400 | ✅ PASS |
| F9-03 | Rapor | Menilai diri sendiri → 400 | ✅ PASS |
| F9-04 | Rapor | Rating di luar 1–5 → 400 | ✅ PASS |
| F9-05 | Rapor | Akun demo Dimas punya rekan pasca-lomba (canReview/alreadyReviewed) | ✅ PASS |
| F9-06 | Rapor | Menilai orang yang bukan rekan setim → 403/400 | ✅ PASS |
| F9-07 | Rapor | Review ganda pada rekan & lomba yang sama → 409 | ✅ PASS |
| F9-09 | Rapor | Rapor publik user: summary + breakdown 1–5 | ✅ PASS |
| F10-01 | Auth | Logout mencabut refresh token | ✅ PASS |
| F10-02 | Auth | Refresh token setelah logout → 401 | ✅ PASS |
| F10-03 | Auth | Logout dari semua perangkat | ✅ PASS |
| F10-04 | Auth | Refresh setelah logout-all → 401 | ✅ PASS |

### 4.3. Catatan hasil
- **F9-06** (menilai orang yang bukan rekan setim): BE mengembalikan `400`, bukan `403` seperti di dokumentasi, karena lomba QA belum selesai sehingga aturan "lomba belum selesai" dicek lebih dulu. Perilaku tetap benar (ditolak).
- Label countdown memakai pembulatan ke atas dari BE: deadline besok malam tampil "Sisa 2 Hari".

---

## 5. Bug & Temuan yang Diperbaiki saat QA

| ID | Temuan | Dampak | Perbaikan | File |
| --- | --- | --- | --- | --- |
| B1 | Validasi Login/Signup memakai bubble bawaan browser dan satu kotak error, belum *Inline Error Message* per field (FR-1) | Tidak memenuhi acceptance criteria US-01 | Form `noValidate` + validasi klien, teks merah di bawah field, border merah, `aria-invalid` | `app/login/page.jsx`, `app/signup/page.jsx` |
| B2 | Di layar < 768px link Navbar disembunyikan tanpa pengganti | Pengguna HP tidak bisa berpindah halaman (NFR Responsiveness) | Tombol menu (hamburger) + daftar link khusus mobile, badge inbox ikut tampil | `components/layout/Navbar.jsx` |
| B3 | Hero gelap bergeser 80px ke kiri (teks terpotong) saat tombol di dalamnya mendapat fokus, akibat glow dekoratif di dalam `overflow-hidden` | Teks hero terpotong (terlihat di Kelola Lomba; pola sama di hero lain) | `overflow-hidden` → `overflow-clip` (tampilan identik, tidak bisa di-scroll) | 9 file hero (Dashboard, Inbox, Matchmaking, Login, Signup, Detail Lomba, BentoCard, DarkHeroSection, Kelola Lomba) |
| B4 | Toggle Open to Collaborate yang terkunci hanya diredupkan di Inbox | FR-4 minta toggle diredupkan/disable | Dashboard & Profil: redup, `cursor-not-allowed`, `aria-disabled`, label "Terkunci" | `app/dashboard/page.jsx`, `components/profile/ProfileView.jsx`, `app/inbox/page.jsx` |
| B5 | Edit Profil menyimpan berurutan; bila tautan portofolio ditolak, bio & skill sudah terlanjur tersimpan | Profil tersimpan sebagian | Validasi domain portofolio di klien sebelum request apa pun | `app/profil/edit/page.jsx` |
| B6 | Halaman Detail Lomba tidak punya Navbar | Tidak bisa ke halaman lain selain breadcrumb | Tambah `Navbar` | `app/competition/[id]/page.jsx` |
| B7 | Modal (Undangan, Rapor, Form Lomba) tidak bisa ditutup dengan Escape | Aksesibilitas keyboard | Hook `useEscapeKey` | `lib/useEscapeKey.js`, `components/modals/*`, `app/competition/kelola/page.jsx` |
| B8 | Status undangan terkirim tampil mentah (`pending/accepted/rejected`) | Konsistensi bahasa | Label Menunggu/Diterima/Ditolak | `app/inbox/page.jsx` |
| B9 | Form Signup terisi data dummy (nama, email, password, skill) | Pengguna bisa tidak sengaja mendaftar dengan data contoh | Semua field kosong secara default; tombol pintasan portofolio mengisi awalan domain saja | `app/signup/page.jsx` |

---

## 6. Yang Belum/Tidak Diuji

| Item | Alasan |
| --- | --- |
| Tampilan error saat backend mati (blok "Gagal Memuat") | Backend sedang dipakai; tidak dimatikan selama QA. Kode error state sudah ada di setiap halaman. |
| Rate limit (10 login/menit) | Akan mengunci login selama 1 menit untuk semua pengujian. |
| Hapus lomba sukses lewat UI | Diuji lewat API (F5-09); lewat UI hanya jalur yang ditolak (UI-23). |
| Navigasi penuh dengan tombol Tab | Hanya dicek Escape & fokus tombol; belum audit a11y menyeluruh. |

---

## 7. Data Uji yang Dibuat selama QA

QA dijalankan di database demo tanpa reset. Data berikut tertinggal:

- Akun QA: `qa.ketua.*`, `qa.anggota.*`, `qa.pengundang.*` (password `password123`) dan `qa.ui.pendaftar@student.ac.id` (password `qaPass2026`).
- Lomba: `[QA] Lomba Uji …` dan `[QA] Lomba Mendesak UI` (tidak bisa dihapus karena sudah punya tim).
- 1 Rapor Kolaborasi dari Dimas untuk Sarah (lomba GEMASTIK).

Untuk mengembalikan data demo ke kondisi awal, jalankan di repo backend:

```bash
npm run db:seed
```

> Perintah ini menghapus **seluruh** isi database lalu mengisi ulang data demo.
