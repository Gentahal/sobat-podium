export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-8 bg-[#F3F4F6] text-[#0C0C20]">
      <div className="max-w-2xl w-full bg-white rounded-2xl p-8 border border-gray-200 shadow-sm text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#FEDC8A] text-[#0C0C20] text-xs font-semibold mb-4">
          🏆 SobatPodium MVP
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-[#0C0C20] mb-3">
          SobatPodium Web Platform
        </h1>
        <p className="text-gray-600 mb-6">
          Platform Agregator Kompetisi & Profesional Matchmaking Mahasiswa Lintas Fakultas.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <a
            href="/dashboard"
            className="px-5 py-2.5 rounded-full bg-[#D89201] hover:bg-[#FEC008] text-[#0C0C20] font-semibold text-sm transition-colors"
          >
            Buka Dashboard →
          </a>
          <a
            href="/lomba"
            className="px-5 py-2.5 rounded-full bg-[#0C0C20] hover:bg-gray-800 text-white font-medium text-sm transition-colors"
          >
            Eksplor Lomba
          </a>
        </div>
      </div>
    </main>
  );
}
