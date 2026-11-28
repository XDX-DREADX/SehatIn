import { getInitials } from '@/utils/formatters';

/**
 * DoctorSchedule — Displays the 6 partner doctors with Green (Online) / Red (Offline) indicators.
 */
export default function DoctorSchedule({ doctors = [], loading = false }) {
  const todayLabel = new Date().toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  return (
    <div className="rounded-2xl border border-border bg-surface p-5 shadow-xs">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="font-serif text-lg font-semibold text-neutral-900">
            Jadwal Dokter Hari Ini
          </h2>
          <p className="text-xs text-neutral-400">{todayLabel}</p>
        </div>
        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-neutral-500">
          <span className="relative flex h-2.5 w-2.5 items-center justify-center">
            <span className="absolute inline-flex h-full w-full animate-pulse rounded-full bg-status-online/45" />
            <span className="relative h-2 w-2 rounded-full bg-status-online" />
          </span>
          Live
        </span>
      </div>

      {loading ? (
        <div className="mt-4 space-y-2.5">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-12 animate-pulse rounded-xl bg-canvas" />
          ))}
        </div>
      ) : doctors.length === 0 ? (
        <div className="mt-6 rounded-xl border border-dashed border-border py-10 text-center text-xs text-neutral-400">
          Belum ada data jadwal dokter.
        </div>
      ) : (
        <div className="mt-4 divide-y divide-border/60">
          {doctors.slice(0, 6).map((doc) => {
            const fullName = doc.profiles?.full_name || 'Dokter Mitra';
            const avatarUrl = doc.profiles?.avatar_url;

            return (
              <div
                key={doc.profile_id}
                className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  {avatarUrl ? (
                    <img
                      src={avatarUrl}
                      alt={fullName}
                      className="h-8 w-8 shrink-0 rounded-full object-cover"
                    />
                  ) : (
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sage-100 text-[11px] font-semibold text-sage-700">
                      {getInitials(fullName)}
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-neutral-900">
                      {fullName}
                    </p>
                    <p className="truncate text-[11px] text-neutral-400">
                      {doc.schedule_info || doc.specialization || 'Dokter Umum'}
                    </p>
                  </div>
                </div>

                <span
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                    doc.is_online
                      ? 'bg-status-online-bg text-status-online'
                      : 'bg-status-offline-bg text-status-offline'
                  }`}
                >
                  <span className="relative flex h-2 w-2 items-center justify-center">
                    {doc.is_online && (
                      <span className="absolute inline-flex h-2.5 w-2.5 animate-pulse rounded-full bg-status-online/45" />
                    )}
                    <span
                      className={`relative h-1.5 w-1.5 rounded-full ${
                        doc.is_online ? 'bg-status-online' : 'bg-status-offline'
                      }`}
                    />
                  </span>
                  {doc.is_online ? 'Online' : 'Offline'}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
