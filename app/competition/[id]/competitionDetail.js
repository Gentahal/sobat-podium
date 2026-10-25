// ============================================================
// DATA MODELS & MASTER DATA LOMBA (SOBAT PODIUM)
// File ini menyimpan semua data lomba dan data detail lomba
// agar mudah dimodifikasi di satu tempat terpusat.
// ============================================================

// ------------------------------------------------------------
// 1. DATA DETAIL LOMBA PRIORITAS UTAMA (HERO BENTO CARD)
// Digunakan untuk Bento Hero Card dan Halaman Detail /competition/gemastik
// ------------------------------------------------------------
export const heroCompDetail = {
  id: "gemastik",
  title: "GEMASTIK XVII: DIVISI UX DESIGN",
  category: "UI/UX & HCD • Puspresnas Kemdikbudristek",
  organizer: "Puspresnas Kemdikbudristek",
  description:
    "Kompetisi TIK mahasiswa paling bergengsi tingkat nasional. Ciptakan solusi desain berbasis User Experience yang solutif untuk isu sosial dan industri nasional.",
  deadline:
    "Sisa 2 Hari : 14 Jam : 35 Menit (Ditutup 28 Oktober 2025, 23:59 WIB)",
  daysLeft: 2,
  footerText:
    "45+ Mahasiswa Sedang Membentuk Tim • Bebas Free-Rider dengan Rapor Kolaborasi",
  rolesNeeded: [
    "Hipster (Lead UI/UX)",
    "Hacker (Frontend / Proto)",
    "Hustler (Pitch & Problem)",
  ],
  takPoints: 40,
  prize: "Rp 30 Juta",
  tools: [
    "Figma Auto-Layout",
    "User Research & Testing",
    "Design System",
    "Business Model Canvas",
  ],
  note: "Harus 3 mahasiswa aktif satu perguruan tinggi (diperbolehkan lintas fakultas/jurusan).",
};

// Alias untuk kompatibilitas
export const gemastikDetail = heroCompDetail;
export const detailData = heroCompDetail;

// ------------------------------------------------------------
// 2. DAFTAR SEMUA LOMBA (MADING DIGITAL / KATALOG LOMBA)
// Digunakan di halaman /competition dan rute dinamis /competition/[id]
// ------------------------------------------------------------
export const competitions = [
  {
    id: 1,
    category: "Inovasi Digital (Puspresnas)",
    title: "LIDM 2026 - Divisi Inovasi Pembelajaran Digital",
    organizer: "Balai Pengembangan Talenta Indonesia (BPTI) Kemendikbud",
    daysLeft: 2,
    rolesNeeded: ["1 Hipster (UI/UX)", "1 Hacker (Web Dev)"],
    takPoints: 25,
    prize: "Rp 50 Jt",
    description:
      "Inovasi pembelajaran berbasis teknologi digital untuk perguruan tinggi di Indonesia. Ciptakan media dan platform edukasi interaktif masa depan.",
    deadline: "Sisa 2 Hari (Ditutup 28 Oktober 2025, 23:59 WIB)",
  },
  {
    id: 2,
    category: "Hackathon",
    title: "LIDM Divisi Inovasi Digital",
    organizer: "IEEE Indonesia",
    daysLeft: 8,
    rolesNeeded: [
      "2 Hacker (Web Dev)",
      "1 Hipster (UI/UX)",
      "1 Hustler (Bisnis)",
    ],
    takPoints: 30,
    prize: "Rp 20 Jt",
    description:
      "Kompetisi inovasi perangkat lunak dan sistem digital cerdas untuk memecahkan tantangan industri modern.",
    deadline: "Sisa 8 Hari (Ditutup 4 November 2025)",
  },
  {
    id: 3,
    category: "UI/UX Design",
    title: "UI/UX National Challenge ITB",
    organizer: "ITB Alumni",
    daysLeft: 14,
    rolesNeeded: ["2 Hipster (UI/UX)", "1 Hacker (Web Dev)"],
    takPoints: 20,
    prize: "Rp 15 Jt",
    description:
      "Tantangan desain produk digital dan solusi antarmuka pengguna human-centered untuk menyelesaikan masalah mobilitas perkotaan.",
    deadline: "Sisa 14 Hari (Ditutup 10 November 2025)",
  },
  {
    id: 4,
    category: "Business Case",
    title: "Business Case Competition BEM",
    organizer: "FE Universitas Indonesia",
    daysLeft: 5,
    rolesNeeded: ["2 Hustler (Bisnis)", "1 Hipster (UI/UX)"],
    takPoints: 15,
    prize: "Rp 10 Jt",
    description:
      "Analisis kasus dan strategi bisnis komprehensif untuk percepatan pertumbuhan startup teknologi dan UMKM berkelanjutan.",
    deadline: "Sisa 5 Hari (Ditutup 1 November 2025)",
  },
  {
    id: 5,
    category: "Hackathon",
    title: "Hackathon Merdeka Belajar",
    organizer: "Kemendikbudristek",
    daysLeft: 12,
    rolesNeeded: [
      "3 Hacker (Web Dev)",
      "1 Hipster (UI/UX)",
      "1 Hustler (Bisnis)",
    ],
    takPoints: 35,
    prize: "Rp 40 Jt",
    description:
      "Ajang kolaborasi intensif 48 jam membangun prototipe solusi digital untuk meningkatkan mutu pendidikan nasional.",
    deadline: "Sisa 12 Hari (Ditutup 8 November 2025)",
  },
  {
    id: 6,
    category: "Business Case",
    title: "Pitch Deck Competition Startup",
    organizer: "Startup Indonesia",
    daysLeft: 20,
    rolesNeeded: [
      "1 Hustler (Bisnis)",
      "1 Hipster (UI/UX)",
      "1 Hacker (Web Dev)",
    ],
    takPoints: 30,
    prize: "Rp 100 Jt",
    description:
      "Kompetisi pitch deck dan validasi pasar bagi calon pendiri startup mahasiswa di hadapan venture capital ternama.",
    deadline: "Sisa 20 Hari (Ditutup 16 November 2025)",
  },
  {
    id: 7,
    category: "UI/UX Design",
    title: "Graphic Design Marathon 2026",
    organizer: "DKV Universitas Gadjah Mada",
    daysLeft: 1,
    rolesNeeded: ["2 Hipster (UI/UX)"],
    takPoints: 10,
    prize: "Rp 5 Jt",
    description:
      "Eksplorasi visual dan identitas merek terpadu dalam format maraton desain kilat untuk kampanye pelestarian budaya.",
    deadline: "Sisa 1 Hari (Ditutup 27 Oktober 2025)",
  },
  {
    id: 8,
    category: "IT & Hackathon",
    title: "Data Science Challenge Batch 4",
    organizer: "Dicoding Indonesia",
    daysLeft: 10,
    rolesNeeded: ["2 Hacker (Data/ML)", "1 Researcher (Riset)"],
    takPoints: 25,
    prize: "Rp 25 Jt",
    description:
      "Tantangan pemodelan prediktif machine learning dan analisis data berskala besar untuk prediksi tren logistik nasional.",
    deadline: "Sisa 10 Hari (Ditutup 6 November 2025)",
  },
  {
    id: 9,
    category: "Business Case",
    title: "Social Impact Innovation Cup",
    organizer: "Yayasan Sosial Indonesia",
    daysLeft: 6,
    rolesNeeded: [
      "1 Hustler (Bisnis)",
      "1 Hipster (UI/UX)",
      "1 Hacker (Web Dev)",
      "1 Researcher (Riset)",
    ],
    takPoints: 15,
    prize: "Rp 8 Jt",
    description:
      "Inisiasi gagasan pemberdayaan masyarakat dan model bisnis sosial yang berorientasi pada pencapaian target SDGs.",
    deadline: "Sisa 6 Hari (Ditutup 2 November 2025)",
  },
];

// ------------------------------------------------------------
// 3. HELPER: AMBIL DATA LOMBA BERDASARKAN ID
// ------------------------------------------------------------
export function getCompetitionById(id) {
  if (!id) return heroCompDetail;

  const idStr = String(id).toLowerCase();
  if (idStr === "gemastik" || idStr === "gemastik-xvii" || idStr === "0") {
    return heroCompDetail;
  }

  const found = competitions.find((c) => String(c.id) === String(id));
  if (found) {
    return {
      ...heroCompDetail,
      id: found.id,
      title: found.title,
      category: `${found.category} • ${found.organizer}`,
      organizer: found.organizer,
      description: found.description || heroCompDetail.description,
      deadline:
        found.deadline || `Sisa ${found.daysLeft} Hari (Ditutup segera)`,
      daysLeft: found.daysLeft,
      rolesNeeded: found.rolesNeeded || heroCompDetail.rolesNeeded,
      takPoints: found.takPoints || heroCompDetail.takPoints,
      prize: found.prize ? `Hadiah ${found.prize}` : heroCompDetail.prize,
    };
  }

  return heroCompDetail;
}

// ------------------------------------------------------------
// 4. KEBUTUHAN SKILL & ROLE PER LOMBA
// ------------------------------------------------------------
export const requiredSkills = {
  roles: [
    "Hipster (Lead UI/UX)",
    "Hacker (Frontend / Proto)",
    "Hustler (Pitch & Problem)",
  ],
  tools: [
    "Figma Auto-Layout",
    "User Research & Testing",
    "Design System",
    "Business Model Canvas",
  ],
  note: "Harus 3 mahasiswa aktif satu perguruan tinggi (diperbolehkan lintas fakultas/jurusan).",
};

// ------------------------------------------------------------
// 5. METRIK, REWARD & PERSYARATAN LOMBA
// ------------------------------------------------------------
export const metricsData = {
  prize: "Rp 30 Juta",
  points: "40 Poin",
  maxTeam: "3 Orang",
  candidatesReady: "18 Kandidat",
  requirements: [
    "Mahasiswa S1/D4/D3 Aktif",
    "Surat Rekomendasi Fakultas / BEM",
    "Bebas Biaya Pendaftaran (Gratis)",
  ],
};

// ------------------------------------------------------------
// 6. TAHAPAN & TIMELINE LOMBA
// ------------------------------------------------------------
export const timelineData = [
  {
    title: "Pendaftaran & Proposal",
    date: "10 - 26 Okt 2025",
    status: "completed",
  },
  {
    title: "Kurasi Internal & Submit Kampus",
    date: "Sedang Berlangsung di Ruang Puspresnas",
    badge: "H-2",
    status: "active",
  },
  {
    title: "Pengumuman Finalis Nasional",
    date: "15 November 2025",
    status: "pending",
  },
  {
    title: "Grand Final & Presentasi Karya",
    date: "01 - 04 Desember 2025",
    status: "pending",
  },
];

// ------------------------------------------------------------
// 7. MOCK DATA KANDIDAT TIM
// ------------------------------------------------------------
export const mockCandidates = [
  {
    id: 1,
    name: "Dimas Pratama",
    major: "DKV • Semester 5",
    role: "Hipster (Lead UI/UX)",
    rating: "4.8",
    completed: 8,
    verified: true,
    desc: "Spesialis design system, visual storytelling, dan interaksi mobile...",
    skills: ["Figma", "User Research", "Design System", "Micro-interaction"],
    isOpen: true,
    image:
      "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=100&auto=format&fit=crop&q=80",
  },
  {
    id: 2,
    name: "Farhan Rizky",
    major: "Informatika • Semester 5",
    role: "Hacker (Fullstack)",
    rating: "4.9",
    completed: 8,
    badge: "Fast Runner Badge (Clean Code Guarantee)",
    desc: "Front-end & mobile enthusiast. Suka eksplorasi Next.js, Tailwind, dan API...",
    skills: ["React.js", "Tailwind CSS", "Next.js", "TypeScript"],
    isOpen: true,
    image:
      "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=100&auto=format&fit=crop&q=80",
  },
  {
    id: 3,
    name: "Sarah Nabila",
    major: "Manajemen FEB • Smstr 7",
    role: "Hustler (Biz & Pitch)",
    rating: "5.0",
    completed: 5,
    badge: "Top Pitcher & BMC Champion 2024",
    desc: "Berpengalaman memenangkan kompetisi Business Plan nasional &...",
    skills: ["Pitch Deck", "Business Case", "Financial Model", "Market Sizing"],
    isOpen: true,
    image:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80",
  },
  {
    id: 4,
    name: "Kevin Ardiansyah",
    major: "Sains Data / AI • Smstr 5",
    role: "Hacker (ML/AI)",
    rating: "4.8",
    completed: 4,
    badge: "Data Wizard • Top 5% Kaggle Rank",
    desc: "Fokus pada Machine Learning, Natural Language Processing, dan...",
    skills: ["Python", "TensorFlow", "Pandas", "Scikit-Learn"],
    isOpen: true,
    image:
      "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=100&auto=format&fit=crop&q=80",
  },
  {
    id: 5,
    name: "Althea Putri",
    major: "Teknik Komputer • Smstr 5",
    role: "Hacker (Embedded/IoT)",
    rating: "4.9",
    completed: 5,
    badge: "Hardware Pro • IoT National Finalist",
    desc: "Spesialis smart device prototyping, ESP32, sensor array, MQTT, dan...",
    skills: ["C++/Arduino", "ESP32", "MQTT", "Node-RED"],
    isOpen: true,
    image:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80",
  },
  {
    id: 6,
    name: "Faras Aulia Prake",
    major: "MBTI • Smstr 7",
    role: "Hustler (Copy & Speaking)",
    rating: "4.8",
    completed: 6,
    badge: "Storyteller • Juara 1 Debat & KTI Nasional",
    desc: "Menyusun narasi pitch kompetisi, copywriting proposal ilmiah, dan...",
    skills: ["Copywriting", "Public Speaking", "KTI", "PR Strategy"],
    isOpen: true,
    image:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80",
  },
];
