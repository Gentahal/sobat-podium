// File: src/data/competitionData.js

import {
  Trophy,
  BadgeCheck,
  Flame,
  Star,
  GraduationCap,
  ShieldCheck,
  CircleCheck,
} from "lucide-react";

export const filterOptions = [
  "Semua",
  "Mendesak < 3 Hari",
  "UI/UX & Desain",
  "IT & Hackathon",
  "Bisnis & KTI",
  "Gratis Pendaftaran",
];

export const trendingSkills = [
  "UI/UX Design",
  "React.js",
  "Figma",
  "Business Case",
  "Python AI",
  "Pitch Deck",
  "Copywriting",
  "Data Science",
  "Flutter",
  "Financial Modeling",
];

export const METRICS = [
  {
    value: "28",
    label: "Lomba Aktif Terverifikasi",
    Icon: Trophy,
    iconClass: "text-goldenrod",
    Trail: BadgeCheck,
    trailClass: "text-[#6B7280]",
  },
  {
    value: "6",
    label: "Tutup Minggu Ini (High Urgency)",
    Icon: Flame,
    iconClass: "text-urgent",
    urgent: true,
    badge: "H-3",
  },
  {
    value: "100+",
    label: "Rata-rata Poin TAK Kampus",
    Icon: Star,
    iconClass: "text-amber",
    Trail: GraduationCap,
    trailClass: "text-[#6B7280]",
  },
  {
    value: "92%",
    label: "Tim Terbentuk Bebas Free-Rider",
    Icon: ShieldCheck,
    iconClass: "text-available",
    Trail: CircleCheck,
    trailClass: "text-available",
  },
];

export const socialAnxietyFeatures = [
  {
    icon: "📋",
    title: "Undangan Formal",
    desc: "Kirim undangan terstruktur tanpa basa-basi via DM",
  },
  {
    icon: "⭐",
    title: "Rapor Kolaborasi",
    desc: "Validasi keahlian rekan melalui review terverifikasi",
  },
  {
    icon: "🛡️",
    title: "Anti Free-Rider",
    desc: "Sistem kepercayaan berbasis kontribusi nyata",
  },
];
