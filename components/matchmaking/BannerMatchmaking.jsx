import Image from "next/image";

export default function BannerMatchmaking({ openTotal }) {
  return (
    <section className="bg-dark rounded-[28px] p-6 sm:p-8 text-white relative overflow-clip shadow-sm flex flex-col justify-between">
      <div className="absolute -top-20 -right-20 w-80 h-80 bg-goldenrod/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/10 text-navajo text-[11px] font-semibold tracking-wide mb-3">
          <span>⚡</span> Cross-Faculty Synergy
        </div>

        <h2 className="text-xl sm:text-2xl md:text-3xl font-extrabold tracking-tight text-white mb-3 leading-snug">
          TEMUKAN REKAN LINTAS FAKULTAS TANPA CANGGUNG →
        </h2>

        <p className="text-gray-300 text-xs sm:text-sm leading-relaxed max-w-xl mb-6">
          Bypass rasa canggung via DM medsos. Ajak mahasiswa berprestasi lintas jurusan dengan validasi portofolio nyata dan skor Rapor Kolaborasi terpercaya.
        </p>
      </div>

      <div className="relative z-10 flex items-center justify-between pt-4 border-t border-white/10">
        <div className="flex -space-x-2">
          {[
            ["profile-1.png", "bg-amber-200"],
            ["profile-2.png", "bg-blue-200"],
            ["profile-3.png", "bg-rose-200"],
          ].map(([photo, background]) => (
            <div key={photo} className={`w-8 h-8 rounded-full ring-2 ring-dark overflow-hidden ${background}`}>
              <Image
                src={`/images/profile/${photo}`}
                alt="User"
                className="w-full h-full object-cover"
              />
            </div>
          ))}
        </div>
        <div>
          <span className="text-xs text-navajo font-bold">
            {typeof openTotal === "number" ? `${openTotal} Mahasiswa` : "Mahasiswa"}
          </span>
          <div className="text-[11px] text-gray-400">Siap Join Tim Lomba</div>
        </div>
      </div>
    </section>
  );
}
