# 🧪 Panduan Manual UI Testing — SobatPodium (Web)

Panduan langkah demi langkah untuk menguji **flow dan tampilan UI** SobatPodium secara manual dari awal sampai akhir. Skenario disusun **berurutan** karena beberapa skenario memakai hasil skenario sebelumnya (mis. undangan yang dikirim di TC-10 diterima di TC-12).

> Dokumen terkait: [FLOW_DAN_QA.md](FLOW_DAN_QA.md) (peta flow & hasil QA) · [qa/api-qa.mjs](qa/api-qa.mjs) (QA API otomatis)

---

## 0. Persiapan

### 0.1. Jalankan aplikasi

1. **Backend** (repo `be-web-sobat-podium`) — reset data demo agar kondisi awal sama dengan panduan ini:
   ```bash
   npm run db:seed
   ```
   ```bash
   npm run start:dev
   ```
   > `db:seed` menghapus seluruh isi database lalu mengisi ulang data demo. Deadline lomba demo dihitung dari waktu seed, jadi jalankan seed di hari yang sama dengan pengujian.
2. **Frontend** (repo `sobat-podium`):
   ```bash
   npm run dev
   ```
3. Buka `http://localhost:3000` di Chrome. Siapkan **DevTools** (F12) untuk tab *Console*, *Application → Local Storage*, dan *Toggle device toolbar*.

### 0.2. Akun uji

| Akun | Email | Password | Peran | Kondisi awal setelah seed |
| --- | --- | --- | --- | --- |
| Dimas | `dimas@student.ac.id` | `password123` | Mahasiswa | Open to Collaborate; **2 undangan masuk** (dari Raka – GarudaHacks, dari Nadia – INBCC); menyimpan 2 lomba; ketua tim GEMASTIK (anggota: Sarah); **1 rekan belum dinilai** (Bima – BITCOMP) |
| Sarah | `sarah@student.ac.id` | `password123` | **Organizer** | Not Available & **terkunci** (anggota tim GEMASTIK yang masih aktif) |
| Raka | `raka@student.ac.id` | `password123` | Mahasiswa | Open to Collaborate |
| Nadia | `nadia@student.ac.id` | `password123` | Mahasiswa | Open to Collaborate |
| Bima | `bima@student.ac.id` | `password123` | Mahasiswa | **Not Available** |
| Penguji baru | dibuat di TC-03, mis. `penguji.ui@student.ac.id` | mis. `uji12345` | Mahasiswa | – |

Lomba demo: **GEMASTIK** (± 2 hari, merah), **GarudaHacks** (± 1,5 hari, merah), **INBCC** (± 7 hari), **Compfest AI** (± 14 hari), serta 2 lomba yang sudah selesai (Hackathon Jabar, BITCOMP).

### 0.3. Cara mencatat hasil
- Centang `[x]` bila hasil sesuai, tulis catatan/screenshot bila tidak.
- Di setiap skenario, pastikan juga **tidak ada error merah di Console**.
- Isi rekap di §3 setelah selesai.

---

## 1. Peta User Flow

```mermaid
flowchart LR
    G[Tamu] -->|TC-01| L[Login / Signup]
    L -->|TC-02..04| D[Dashboard]
    D -->|TC-06| C[Daftar Lomba]
    C -->|TC-07| CD[Detail Lomba]
    CD -->|TC-08| S[Lomba Tersimpan]
    CD -->|TC-14| BT[Buat Tim]
    D -->|TC-09| M[Matchmaking]
    M -->|TC-10| P[Profil Publik]
    P -->|TC-10/11| U[Modal Undangan]
    BT --> U
    U -->|TC-12/13| I[Inbox]
    I -->|TC-15| R[Rapor Kolaborasi]
    D -->|TC-16| PR[Profil & Edit Profil]
    C -->|TC-17| K[Kelola Lomba - Organizer]
    PR -->|TC-18| O[Logout]
```

---

## 2. Skenario Uji

### TC-01 — Proteksi halaman (tamu)
**Akun:** belum login (hapus Local Storage bila perlu)

| # | Langkah | Hasil yang diharapkan | ✔ |
| --- | --- | --- | --- |
| 1 | Buka `http://localhost:3000/` | Diarahkan ke `/login` | [ ] |
| 2 | Buka `/dashboard`, `/inbox`, `/matchmaking`, `/profil` satu per satu | Masing-masing diarahkan ke `/login?next=<halaman>` | [ ] |
| 3 | Buka `/competition` | Daftar lomba tampil tanpa login (halaman publik) | [ ] |
| 4 | Buka detail salah satu lomba | Detail tampil; bagian "Mahasiswa Siap Diajak" berisi ajakan **Masuk & Cari Rekan** | [ ] |
| 5 | Klik **Simpan Lomba** | Diarahkan ke `/login?next=/competition/<id>` | [ ] |
| 6 | Buka `/profil/<id>` (id terlihat di URL saat membuka profil dari Matchmaking; ulangi langkah ini setelah TC-09) | Profil publik tampil tanpa email/NIM, tombol **Undang ke Tim** | [ ] |

### TC-02 — Validasi form Signup (FR-1)
**Akun:** tamu · **Halaman:** `/signup`

| # | Langkah | Hasil yang diharapkan | ✔ |
| --- | --- | --- | --- |
| 1 | Pastikan semua field kosong | Form tidak berisi data contoh | [ ] |
| 2 | Klik **Buat Akun & Mulai Kolaborasi** tanpa mengisi apa pun | Halaman tidak refresh; muncul teks merah di bawah Nama, Email, Program Studi, Kata Sandi; border field merah; kotak "Periksa kembali kolom yang ditandai merah." | [ ] |
| 3 | Isi email `abc` lalu submit | "Format email tidak valid, contoh: nama@student.ac.id" | [ ] |
| 4 | Isi password `abcdefgh` (tanpa angka) | "Kata sandi harus kombinasi huruf dan angka." | [ ] |
| 5 | Isi tautan GitHub `https://gitlab.com/abc` | "Tautan harus dari domain github.com" | [ ] |
| 6 | Pilih 6 skill | Muncul peringatan maksimal 5 keahlian | [ ] |
| 7 | Isi email yang sudah terdaftar `dimas@student.ac.id` + data valid lain, submit | Kotak error "Email sudah terdaftar" | [ ] |

### TC-03 — Signup sukses & Empty State (FR-2)
| # | Langkah | Hasil yang diharapkan | ✔ |
| --- | --- | --- | --- |
| 1 | Isi data valid: nama "Penguji UI", email baru, fakultas, prodi, peran Hipster, 2–3 skill, GitHub `https://github.com/penguji`, password `uji12345`, toggle Open to Collaborate aktif | – | [ ] |
| 2 | Submit | Masuk ke `/dashboard` otomatis | [ ] |
| 3 | Lihat bagian atas dashboard | Kartu **"Ruang kolaborasimu masih kosong"** dengan tombol **Eksplor Lomba Sekarang** | [ ] |
| 4 | Lihat metrik | Lomba Tersimpan 0, Undangan Masuk 0, Reputasi 0.0, Rapor 0 | [ ] |
| 5 | Klik **Eksplor Lomba Sekarang** | Pindah ke `/competition` | [ ] |
| 6 | Klik avatar (kanan atas) | `/profil` menampilkan nama, skill, tautan GitHub yang diisi saat signup | [ ] |

### TC-04 — Login, validasi & redirect
**Persiapan:** logout dulu (Profil → **Keluar**)

| # | Langkah | Hasil yang diharapkan | ✔ |
| --- | --- | --- | --- |
| 1 | Buka `/inbox` | Diarahkan ke `/login?next=%2Finbox` | [ ] |
| 2 | Kosongkan email & password, klik **Masuk** | Teks merah di bawah Email ("Email wajib diisi.") dan Kata Sandi | [ ] |
| 3 | Email `abc` | "Format email tidak valid, gunakan email aktif Anda." | [ ] |
| 4 | Email Dimas + password `salah123` | Kotak error "Email atau password salah" | [ ] |
| 5 | Password benar `password123` | Masuk dan langsung ke **`/inbox`** (bukan dashboard) | [ ] |
| 6 | Klik **Tampilkan** pada password | Password terlihat / tersembunyi bergantian | [ ] |

### TC-05 — Dashboard (US-02)
**Akun:** Dimas · **Halaman:** `/dashboard`

| # | Langkah | Hasil yang diharapkan | ✔ |
| --- | --- | --- | --- |
| 1 | Lihat header | "Ruang Kolaborasi Dimas Pratama", fakultas FIK, badge hijau **Open to Collaborate** | [ ] |
| 2 | Lihat Metrik Prestasi | Lomba Tersimpan **2**, Undangan Masuk **2**, Reputasi **5.0**, Rapor Diterima **3** | [ ] |
| 3 | Kartu Inbox Tim | Undangan dari Raka/Nadia dengan tombol Terima & Tolak (**jangan diklik dulu**) | [ ] |
| 4 | Kartu Urgensi Tinggi | Lomba mendesak (GEMASTIK/GarudaHacks) dengan badge merah sisa hari | [ ] |
| 5 | Kartu Rekomendasi Rekan | Nama, fakultas, rating, skill; klik nama → profil publik | [ ] |
| 6 | Klik **Lomba Tersimpan ↗** di metrik | Pindah ke `/competition/tersimpan` | [ ] |
| 7 | Kembali, klik **+ Tambah Skill**, isi "Framer" | Skill bertambah dan tetap ada setelah refresh | [ ] |
| 8 | Badge Inbox di Navbar | Menampilkan angka **2** | [ ] |

### TC-06 — Aggregator Lomba (US-03, FR-3)
**Akun:** Dimas · **Halaman:** `/competition`

| # | Langkah | Hasil yang diharapkan | ✔ |
| --- | --- | --- | --- |
| 1 | Muat halaman | Skeleton loading sebentar, lalu kartu lomba | [ ] |
| 2 | Lihat hero | Lomba dengan deadline paling dekat (GarudaHacks), badge merah "Sisa … Ditutup <tanggal>" | [ ] |
| 3 | Lihat kartu GEMASTIK/GarudaHacks | Badge countdown **merah** (< 3 hari) | [ ] |
| 4 | Lihat kartu INBCC/Compfest | Badge countdown abu-abu (normal) | [ ] |
| 5 | Lihat chip filter | Semua (4), Mendesak < 3 Hari (2), dan kategori dengan jumlahnya | [ ] |
| 6 | Klik **Mendesak < 3 Hari** | Hanya 2 lomba mendesak | [ ] |
| 7 | Klik chip kategori "UI/UX" | Hanya lomba kategori UI/UX | [ ] |
| 8 | Klik **Semua**, lalu klik skill "Figma" di sidebar | Chip "Pencarian: "Figma"" muncul, hasil terfilter; klik ✕ untuk menghapus | [ ] |
| 9 | Kombinasi filter tanpa hasil (mis. kategori + skill yang tidak cocok) | Pesan "Tidak Ada Lomba Ditemukan" + tombol **Reset Filter** | [ ] |
| 10 | Bila lomba > 4, uji tombol halaman 1/2 dan panah | Kartu berganti sesuai halaman | [ ] |
| 11 | Sidebar Metrik Kurasi | "Lomba Aktif Terverifikasi" dan "Tutup Minggu Ini" sesuai jumlah lomba | [ ] |
| 12 | Klik **Eksplor Direktori Mahasiswa** | Pindah ke `/matchmaking` | [ ] |

### TC-07 — Detail Lomba & Bookmark
**Akun:** Dimas · Buka detail **INBCC** dari kartu "Detail & Cari Tim"

| # | Langkah | Hasil yang diharapkan | ✔ |
| --- | --- | --- | --- |
| 1 | Lihat halaman | Navbar, breadcrumb LOMBA › judul, judul, deskripsi, badge deadline, skill dibutuhkan, hadiah, tingkat, maks tim, persyaratan, timeline | [ ] |
| 2 | Timeline | "Publikasi Lomba" ✔, "Batas Pendaftaran" aktif (titik merah berdenyut), "Isi Rapor Kolaborasi" menunggu | [ ] |
| 3 | Klik **Salin Tautan Lomba** | Alert "Tautan lomba berhasil disalin" | [ ] |
| 4 | Klik **Halaman Resmi** | Tab baru ke URL pendaftaran | [ ] |
| 5 | Klik **Simpan Lomba** | Tombol berubah kuning **Tersimpan** | [ ] |
| 6 | Refresh halaman | Tetap **Tersimpan** | [ ] |
| 7 | Bagian "Mahasiswa Siap Diajak" | Kartu kandidat dengan Match Score; filter Semua/Hipster/Hacker/Hustler bekerja | [ ] |
| 8 | Klik **Lihat Profil** pada kandidat | Pindah ke `/profil/<id>` | [ ] |
| 9 | Buka `/competition/999999` | Halaman "Gagal Memuat Detail Lomba – Lomba tidak ditemukan" + tombol kembali | [ ] |

### TC-08 — Lomba Tersimpan
**Akun:** Dimas · **Halaman:** `/competition/tersimpan` (atau tombol 🔖 Lomba Tersimpan di `/competition`)

| # | Langkah | Hasil yang diharapkan | ✔ |
| --- | --- | --- | --- |
| 1 | Muat halaman | GEMASTIK, GarudaHacks, INBCC tampil; ringkasan "3 aktif • 0 sudah ditutup" | [ ] |
| 2 | Klik **Hapus dari Tersimpan** pada INBCC | Kartu hilang | [ ] |
| 3 | Buka Dashboard | Lomba Tersimpan = 2 | [ ] |

### TC-09 — Matchmaking (US-05)
**Akun:** Dimas · **Halaman:** `/matchmaking`

| # | Langkah | Hasil yang diharapkan | ✔ |
| --- | --- | --- | --- |
| 1 | Muat halaman | Kartu mahasiswa (Dimas sendiri **tidak** tampil); hero menampilkan jumlah mahasiswa Open to Collab | [ ] |
| 2 | Ketik "Nadia" di pencarian | Setelah ± 0,5 detik hasil hanya Nadia | [ ] |
| 3 | Kosongkan, pilih dropdown fakultas "Fakultas Informatika (FIF)" | Hanya mahasiswa FIF | [ ] |
| 4 | Klik chip peran **Hacker** | Hanya peran Hacker; klik **Hipster** juga → gabungan keduanya | [ ] |
| 5 | Klik skill "Figma" di sidebar | Hanya yang punya skill Figma; klik "+N Skill Lainnya" menampilkan semua skill | [ ] |
| 6 | Klik **Hanya Open to Collaborate** | Bima & Sarah (Not Available) hilang | [ ] |
| 7 | Urutkan **Rating Tertinggi** / **Nama A–Z** | Urutan kartu berubah | [ ] |
| 8 | Kombinasi tanpa hasil | Pesan kosong + **Reset Filter & Pencarian** mengembalikan semua | [ ] |
| 9 | Kartu Bima | Badge abu "Not Available", tombol **Sedang Tidak Tersedia** (tidak bisa diklik) | [ ] |
| 10 | Klik **Lihat Profil** | Pindah ke profil publik | [ ] |

### TC-10 — Profil Publik & Kirim Undangan (US-06)
**Akun:** Penguji baru (TC-03) — logout Dimas lalu login sebagai penguji

| # | Langkah | Hasil yang diharapkan | ✔ |
| --- | --- | --- | --- |
| 1 | Matchmaking → **Lihat Profil** Raka | Profil publik: rating, skill, portofolio, riwayat kolaborasi, ulasan rekan; tidak ada email/NIM | [ ] |
| 2 | Klik **Undang ke Tim** | Modal "Kirim Undangan Formal" dengan pilihan lomba aktif, peran, template pesan terisi nama Raka | [ ] |
| 3 | Ganti template / lomba | Isi pesan ikut menyesuaikan nama lomba & peran | [ ] |
| 4 | Tekan tombol **Escape** | Modal tertutup | [ ] |
| 5 | Buka modal lagi, pilih lomba **INBCC**, klik **Kirim Undangan** | "✓ Undangan formal berhasil dikirim…", modal tertutup, tombol menjadi **Undangan Terkirim ✓** | [ ] |
| 6 | Kembali ke Matchmaking, buka modal untuk **Nadia**, hapus isi pesan hingga < 5 huruf, kirim | Pesan error merah di modal (minimal 5 karakter) | [ ] |

### TC-11 — Aturan undangan (error)
**Akun:** Penguji baru

| # | Langkah | Hasil yang diharapkan | ✔ |
| --- | --- | --- | --- |
| 1 | Undang Raka lagi untuk lomba **INBCC** | Error di modal: undangan pending yang sama sudah ada | [ ] |
| 2 | Buka profil Bima | Tombol **Sedang Tidak Tersedia** (disabled) | [ ] |

### TC-12 — Inbox: Tolak & Terima (US-06, FR-4)
**Akun:** Dimas · **Halaman:** `/inbox`

| # | Langkah | Hasil yang diharapkan | ✔ |
| --- | --- | --- | --- |
| 1 | Tab **Undangan Masuk (2)** | 2 kartu pending dengan garis merah, sisa hari, peran, pesan | [ ] |
| 2 | Status hero | "Status: Available (Open to Collaborate)", toggle hijau | [ ] |
| 3 | Klik **Tolak Sopan** pada undangan Nadia (INBCC) | Kartu berubah "telah ditolak"; badge inbox berkurang | [ ] |
| 4 | Klik **Terima & Gabung** pada undangan Raka (GarudaHacks) | Pesan "Undangan diterima. Status Open to Collaborate otomatis dinonaktifkan."; kartu hijau **DITERIMA & BERGABUNG** | [ ] |
| 5 | Lihat toggle hero | "Not Available", keterangan 🔒 terkunci, toggle **redup** | [ ] |
| 6 | Klik toggle | Tidak berubah; muncul pesan status terkunci | [ ] |
| 7 | Dropdown **Status** → Diterima / Ditolak / Menunggu | Daftar terfilter sesuai status | [ ] |
| 8 | Buka Dashboard & Profil | Badge "Not Available 🔒" redup; avatar Navbar bertitik abu-abu | [ ] |
| 9 | Profil → Riwayat | GarudaHacks muncul sebagai kolaborasi aktif 🚀 bersama Raka | [ ] |

### TC-13 — Batalkan undangan terkirim
**Akun:** Penguji baru · **Halaman:** `/inbox` → tab **Undangan Terkirim**

| # | Langkah | Hasil yang diharapkan | ✔ |
| --- | --- | --- | --- |
| 1 | Lihat tab | Undangan ke Raka (INBCC) berstatus **MENUNGGU** | [ ] |
| 2 | Klik **Batalkan Undangan** | "Undangan berhasil dibatalkan.", jumlah tab berkurang | [ ] |
| 3 | Login sebagai Raka (opsional) | Undangan tersebut tidak ada di Inbox Raka | [ ] |

### TC-14 — Buat Tim
**Akun:** Penguji baru · Dari detail **Compfest AI** klik **Buat Tim**

| # | Langkah | Hasil yang diharapkan | ✔ |
| --- | --- | --- | --- |
| 1 | Halaman `/buat-tim?competitionId=<id>` | Lomba Compfest terpilih di dropdown; badge hero menampilkan judul & deadline; formasi target sesuai ukuran tim | [ ] |
| 2 | Kartu Ketua Tim | Nama & avatar penguji | [ ] |
| 3 | Skill Tags | Berisi skill yang dibutuhkan lomba | [ ] |
| 4 | Ganti lomba di dropdown | Skill & rekomendasi kandidat ikut berganti | [ ] |
| 5 | Ubah nama tim & klik **Kustomisasi Pesan**, edit pesan, **Simpan Pesan** | Pratinjau berubah | [ ] |
| 6 | Klik **Undang Instan** pada salah satu kandidat (mis. Nadia) | Toast "📩 Undangan … berhasil dikirimkan ke <nama>!", kartu jadi **Terkirim** | [ ] |
| 7 | Klik **Cari Anggota** | Halaman scroll ke rekomendasi + toast penjelasan | [ ] |
| 8 | Inbox → Undangan Terkirim | Undangan tadi ada dengan pesan yang diawali "Halo <nama kandidat>!" → klik **Batalkan Undangan** untuk merapikan data | [ ] |

### TC-15 — Rapor Kolaborasi / Peer Review (US-07)
**Akun:** Dimas · **Halaman:** `/inbox` → tab **Menunggu Rapor (1)**

| # | Langkah | Hasil yang diharapkan | ✔ |
| --- | --- | --- | --- |
| 1 | Lihat daftar | Bima (BITCOMP) dengan tombol **Isi Rapor Kolaborasi ★**; rekan lain "✓ Sudah Dinilai"; GarudaHacks/GEMASTIK "Lomba Masih Berjalan" | [ ] |
| 2 | Klik **Isi Rapor Kolaborasi ★** | Modal dengan Bima terpilih otomatis | [ ] |
| 3 | Isi ulasan "ok" lalu **Kirim Rapor** | "Ulasan minimal 5 karakter." | [ ] |
| 4 | Pilih ★ 4, isi ulasan ≥ 5 karakter, kirim | "✓ Rapor Kolaborasi berhasil disimpan!", modal tertutup, Bima jadi "✓ Sudah Dinilai", tab Menunggu Rapor (0) | [ ] |
| 5 | Klik **Buka Form Rapor** di sidebar | Modal menjelaskan belum ada rekan yang bisa dinilai | [ ] |
| 6 | Buka profil publik Bima | Ulasan Dimas tampil di "Rapor Kolaborasi", reputasi & breakdown bintang ter-update | [ ] |
| 7 | Dashboard → **Buka Form Evaluasi** | Modal yang sama (tidak ada rekan tersisa) | [ ] |

### TC-16 — Profil Saya & Edit Profil (US-04)
**Akun:** Penguji baru · **Halaman:** `/profil` → **Kustomisasi Profil**

| # | Langkah | Hasil yang diharapkan | ✔ |
| --- | --- | --- | --- |
| 1 | `/profil` | Kartu identitas, Keahlian + Kelengkapan Profil %, Rapor Reputasi, Portofolio, Riwayat, Ulasan, Keamanan Akun | [ ] |
| 2 | Klik **Ubah Status** | Toggle Open ↔ Not Available; titik hijau/abu di avatar & Navbar ikut berubah | [ ] |
| 3 | Edit Profil: data terisi dari server | Nama, prodi, NIM, bio, peran, skill, tautan sesuai profil | [ ] |
| 4 | Ketik skill baru + **Enter** | Skill bertambah; klik skill untuk menghapus | [ ] |
| 5 | Hapus semua skill, **Simpan Perubahan** | "Minimal 1 skill wajib diisi." | [ ] |
| 6 | Isi Behance `https://dribbble.com/x`, simpan | "URL harus berasal dari behance.net" di bawah field; **tidak ada data yang berubah** di `/profil` | [ ] |
| 7 | Bio > 500 karakter | Error dari server tampil | [ ] |
| 8 | Data valid → **Simpan Perubahan** | "✓ Perubahan profil berhasil disimpan…", kembali ke `/profil` dengan data baru | [ ] |
| 9 | Statistik & Bobot Profil | Kelengkapan profil dan bar progres sesuai isian | [ ] |

### TC-17 — Kelola Lomba (Organizer)
**Akun:** Sarah

| # | Langkah | Hasil yang diharapkan | ✔ |
| --- | --- | --- | --- |
| 1 | `/competition` | Tombol **🏛️ Kelola Lomba** muncul (tidak muncul untuk Dimas) | [ ] |
| 2 | Klik Kelola Lomba | Daftar lomba yang dipublikasikan Sarah | [ ] |
| 3 | **Tambah Lomba**, submit kosong | Browser menandai field wajib (Judul, Penyelenggara, Kategori, Deskripsi, Deadline); form tidak terkirim | [ ] |
| 4 | Isi data, URL pendaftaran `ftp://x` | Error inline di bawah URL | [ ] |
| 5 | Deadline kemarin | "Deadline lomba harus di masa depan" | [ ] |
| 6 | Min anggota 4, maks 2 | Error di field Maks. Anggota | [ ] |
| 7 | Data valid, deadline **besok** → **Publikasikan** | Pesan sukses; lomba muncul paling atas dengan badge merah | [ ] |
| 8 | Buka `/competition` | Lomba baru jadi hero dan muncul di filter Mendesak | [ ] |
| 9 | **Ubah** lomba baru, ganti hadiah | Form terisi data lama; tersimpan "berhasil diperbarui" | [ ] |
| 10 | **Hapus** lomba baru → OK | Lomba hilang + pesan sukses | [ ] |
| 11 | **Hapus** GEMASTIK | Ditolak: "…sudah memiliki tim yang terbentuk sehingga tidak dapat dihapus" | [ ] |
| 12 | Lomba yang sudah selesai | Tombol **Ubah** redup/disabled | [ ] |
| 13 | Tekan Escape saat form terbuka | Form tertutup | [ ] |
| 14 | Login Dimas, buka `/competition/kelola` | Pesan "Khusus Pengurus Organisasi" | [ ] |

### TC-18 — Sesi & Logout
**Akun:** siapa saja

| # | Langkah | Hasil yang diharapkan | ✔ |
| --- | --- | --- | --- |
| 1 | DevTools → Local Storage → ubah `sobatpodium_token` jadi teks acak → refresh `/dashboard` | Halaman tetap termuat (token diperbarui otomatis); di tab Network ada 1 request `POST /api/auth/refresh` | [ ] |
| 2 | Ubah `sobatpodium_token` **dan** `sobatpodium_refresh_token` jadi teks acak → refresh | Diarahkan ke `/login?next=…` dan Local Storage dikosongkan | [ ] |
| 3 | Login lagi, Profil → **Keluar** | Kembali ke `/login`; Local Storage kosong; tombol Back tidak bisa membuka dashboard | [ ] |
| 4 | Login di 2 browser/jendela incognito, di salah satu klik **Keluar dari Semua Perangkat** → OK | Jendela ini ke `/login`; jendela lain ikut diarahkan ke login setelah access token habis/diubah (refresh ditolak) | [ ] |

### TC-19 — Responsif (NFR)
Gunakan *Toggle device toolbar* di DevTools.

| # | Langkah | Hasil yang diharapkan | ✔ |
| --- | --- | --- | --- |
| 1 | Lebar **390px**, buka setiap halaman | Tidak ada scroll horizontal; kartu tersusun 1 kolom | [ ] |
| 2 | Navbar di 390px | Tombol menu ☰ muncul; klik → daftar Dashboard, Competition, Matchmaking, Inbox, Buat Tim; menu aktif berwarna kuning; titik merah bila ada undangan | [ ] |
| 3 | Klik salah satu menu | Pindah halaman dan menu tertutup | [ ] |
| 4 | Modal undangan/rapor/form lomba di 390px | Modal muat di layar dan bisa di-scroll | [ ] |
| 5 | Lebar **1440px** | Layout grid 2 kolom (konten + sidebar) rapi, tidak melebar penuh | [ ] |

### TC-20 — Aksesibilitas & State UI
| # | Langkah | Hasil yang diharapkan | ✔ |
| --- | --- | --- | --- |
| 1 | Halaman Login: tekan **Tab** berulang | Fokus berpindah Email → Lupa password → Password → Tampilkan → Ingat saya → Masuk, dengan outline fokus terlihat | [ ] |
| 2 | Isi form Login dengan keyboard saja + **Enter** | Bisa login tanpa mouse | [ ] |
| 3 | Modal mana pun + **Escape** | Modal tertutup | [ ] |
| 4 | Network → *Slow 3G*, buka `/competition` & `/matchmaking` | Skeleton loading tampil sebelum data | [ ] |
| 5 | Matikan backend (Ctrl+C), buka `/competition` | Badge "Gagal Terhubung" + blok error "Gagal Memuat Daftar Lomba" dan tombol **Coba Muat Ulang** | [ ] |
| 6 | Nyalakan backend, klik **Coba Muat Ulang** | Data tampil kembali | [ ] |
| 7 | Backend mati, coba login | Kotak error merah tampil (mis. "Internal Server Error" dari proxy Next.js) dan tidak masuk dashboard | [ ] |

---

## 3. Rekap Hasil

| TC | Nama | Jumlah langkah | Lulus | Gagal | Catatan |
| --- | --- | --- | --- | --- | --- |
| TC-01 | Proteksi halaman | 6 | | | |
| TC-02 | Validasi Signup | 7 | | | |
| TC-03 | Signup & Empty State | 6 | | | |
| TC-04 | Login & redirect | 6 | | | |
| TC-05 | Dashboard | 8 | | | |
| TC-06 | Aggregator Lomba | 12 | | | |
| TC-07 | Detail & Bookmark | 9 | | | |
| TC-08 | Lomba Tersimpan | 3 | | | |
| TC-09 | Matchmaking | 10 | | | |
| TC-10 | Profil Publik & Undangan | 6 | | | |
| TC-11 | Aturan Undangan | 2 | | | |
| TC-12 | Inbox Tolak/Terima & FR-4 | 9 | | | |
| TC-13 | Batalkan Undangan | 3 | | | |
| TC-14 | Buat Tim | 8 | | | |
| TC-15 | Rapor Kolaborasi | 7 | | | |
| TC-16 | Profil & Edit Profil | 9 | | | |
| TC-17 | Kelola Lomba | 14 | | | |
| TC-18 | Sesi & Logout | 4 | | | |
| TC-19 | Responsif | 5 | | | |
| TC-20 | Aksesibilitas & State | 7 | | | |
| **Total** | | **141** | | | |

**Penguji:** ____________________ **Tanggal:** ____________ **Browser/OS:** ____________________

### Template laporan bug

```text
ID Bug      : BUG-xx
TC / Langkah: TC-xx #y
Akun        :
Langkah     : 1. … 2. … 3. …
Diharapkan  :
Aktual      :
Bukti       : screenshot / pesan Console
Prioritas   : Tinggi / Sedang / Rendah
```

---

## 4. Setelah Pengujian

Pengujian ini mengubah data demo (undangan diterima, rapor baru, akun penguji). Kembalikan ke kondisi awal sebelum demo/presentasi:

```bash
npm run db:seed
```
