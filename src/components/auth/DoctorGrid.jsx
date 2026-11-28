import { ArrowLeft, ArrowRight, Clock, AlertCircle } from 'lucide-react';
import { useDoctorsRealtime } from '@/features/doctors/useDoctorsRealtime';
import { getInitials } from '@/utils/formatters';

/**
 * DoctorGrid — Login State 2B (Khusus Dokter).
 * Fetches and displays 6 doctor cards from public.doctors joined with public.profiles,
 * with live Supabase Realtime updates on is_online.
 */
export default function DoctorGrid({ onSelectDoctor, onBack }) {
  const { doctors, loading, error } = useDoctorsRealtime();
  const visibleDoctors = doctors.slice(0, 6);

  return (
    <div>
      <button
        type="button"
        onClick={onBack}
        className="mb-3 inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500 transition-colors hover:text-sage-700"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Kembali pilih peran
      </button>

      <p className="text-[11px] font-semibold uppercase tracking-widest text-neutral-400">
        LANGKAH 2 · DOKTER MITRA
      </p>
      <h1 className="mt-1 font-serif text-2xl font-semibold text-neutral-900">
        Pilih profil dokter Anda
      </h1>
      <p className="mt-1.5 text-sm text-neutral-500">
        Pilih nama Anda dari daftar dokter mitra untuk melanjutkan verifikasi kata sandi.
      </p>

      {loading && (
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {[...Array(6)].map((_, idx) => (
            <div
              key={idx}
              className="h-24 animate-pulse rounded-xl border border-border bg-canvas p-4"
            />
          ))}
        </div>
      )}

      {!loading && error && (
        <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            <p className="font-semibold">Tidak dapat memuat daftar dokter</p>
            <p className="mt-0.5 text-red-600">{error}</p>
          </div>
        </div>
      )}

      {!loading && !error && visibleDoctors.length === 0 && (
        <div className="mt-5 rounded-xl border border-border bg-canvas p-6 text-center text-xs text-neutral-500">
          Belum ada data dokter yang terdaftar di sistem.
        </div>
      )}

      {!loading && !error && visibleDoctors.length > 0 && (
        <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {visibleDoctors.map((doc) => {
            const fullName = doc.profiles?.full_name || 'Dokter Mitra';
            const avatarUrl = doc.profiles?.avatar_url;
            return (
              <button
                key={doc.profile_id}
                type="button"
                onClick={() => onSelectDoctor(doc)}
                className="group flex items-center gap-3 rounded-xl border border-border bg-surface p-3.5 text-left transition-all duration-150 hover:border-sage-400 hover:bg-sage-50/40 hover:shadow-sm focus:outline-none focus:ring-2 focus:ring-sage-500/40"
              >
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt={fullName}
                    className="h-10 w-10 shrink-0 rounded-full object-cover"
                  />
                ) : (
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sage-100 text-xs font-semibold text-sage-700 transition-colors group-hover:bg-sage-500 group-hover:text-white">
                    {getInitials(fullName)}
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold text-neutral-900">
                    {fullName}
                  </p>
                  <p className="truncate text-[11px] text-neutral-500">
                    {doc.specialization || 'Dokter Umum'}
                  </p>
                  {doc.schedule_info && (
                    <p className="mt-1 flex items-center gap-1 text-[10px] text-neutral-400">
                      <Clock className="h-3 w-3" />
                      <span className="truncate">{doc.schedule_info}</span>
                    </p>
                  )}
                </div>

                <ArrowRight className="h-3.5 w-3.5 shrink-0 text-neutral-300 transition-transform group-hover:translate-x-0.5 group-hover:text-sage-600" />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
