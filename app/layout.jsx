import { Poppins } from "next/font/google";
import "./globals.css";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-poppins",
  display: "swap",
});

export const metadata = {
  title: "SobatPodium — Platform Agregator Kompetisi & Matchmaking Mahasiswa",
  description: "Platform kurasi kompetisi dan matchmaking tim mahasiswa lintas fakultas tanpa free-rider.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="id" className={`${poppins.variable} h-full antialiased`}>
      <body className="min-h-full w-full max-w-full flex flex-col font-sans bg-white text-[#0C0C20] overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}
