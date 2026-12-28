import MahasiswaCard from "@/components/matchmaking/MahasiswaCard";

// Hasil pencarian: tampilan loading, error, kosong, atau daftar kartu
export default function DaftarMahasiswa({
  status,
  errorMessage,
  students,
  searchQuery,
  invitedIds,
  onRetry,
  onReset,
  onInvite,
}) {
  if (status === "loading") {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm h-56 animate-pulse" />
        ))}
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="bg-white rounded-2xl p-12 text-center border border-red-100 shadow-sm">
        <p className="text-sm font-bold text-red-600">{errorMessage}</p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-3 bg-goldenrod text-dark font-bold text-xs px-4 py-2 rounded-full cursor-pointer"
        >
          Coba Lagi
        </button>
      </div>
    );
  }

  if (students.length === 0) {
    return (
      <div className="bg-white rounded-2xl p-12 text-center border border-gray-100 shadow-sm">
        <p className="text-sm font-bold text-gray-600">
          Tidak ada mahasiswa yang ditemukan{searchQuery ? ` untuk pencarian "${searchQuery}"` : ""}.
        </p>
        <button
          type="button"
          onClick={onReset}
          className="mt-3 bg-goldenrod text-dark font-bold text-xs px-4 py-2 rounded-full cursor-pointer"
        >
          Reset Filter & Pencarian
        </button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
      {students.map((student) => (
        <MahasiswaCard
          key={student.id}
          student={student}
          isInvited={Boolean(invitedIds[student.id])}
          onInvite={onInvite}
        />
      ))}
    </div>
  );
}
