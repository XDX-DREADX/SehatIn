import { Link } from 'react-router-dom';
import { getInitials } from '@/utils/formatters';
import { VISIT_STATUS_COLORS, VISIT_STATUS_LABELS } from '@/utils/constants';

/**
 * TodayPatientsTable — Displays today's sick students sorted newest first.
 */
export default function TodayPatientsTable({ visits = [], loading = false }) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-5 shadow-xs">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-lg font-semibold text-neutral-900">
            Pasien Sakit Hari Ini
          </h2>
          <p className="text-xs text-neutral-500">Diurutkan dari input terbaru</p>
        </div>
        <Link
          to="/data-pasien"
          className="text-xs font-medium text-sage-600 hover:text-sage-700"
        >
          Lihat semua →
        </Link>
      </div>

      {loading ? (
        <div className="mt-4 space-y-2.5">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-12 animate-pulse rounded-xl bg-canvas" />
          ))}
        </div>
      ) : visits.length === 0 ? (
        <div className="mt-6 rounded-xl border border-dashed border-border py-10 text-center text-xs text-neutral-400">
          Belum ada pasien sakit yang masuk hari ini.
        </div>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                <th className="pb-2.5 pr-3">Santri</th>
                <th className="pb-2.5 pr-3">Keluhan</th>
                <th className="pb-2.5 pr-3">Masuk</th>
                <th className="pb-2.5 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {visits.slice(0, 6).map((visit) => {
                const student = visit.students;
                const statusStyle =
                  VISIT_STATUS_COLORS[visit.status] || VISIT_STATUS_COLORS.observasi;
                const timeStr = visit.check_in_time
                  ? new Date(visit.check_in_time).toLocaleTimeString('id-ID', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })
                  : '—';

                return (
                  <tr key={visit.id} className="transition-colors hover:bg-canvas/50">
                    <td className="py-3 pr-3">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sage-100 text-xs font-semibold text-sage-700">
                          {getInitials(student?.full_name)}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-neutral-900">
                            {student?.full_name || 'Santri'}
                          </p>
                          <p className="truncate text-[11px] text-neutral-400">
                            {student?.class_name || '—'} · {student?.dorm_room || '—'}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="max-w-[220px] py-3 pr-3">
                      <p className="truncate text-xs text-neutral-700">
                        {visit.symptoms}
                      </p>
                    </td>
                    <td className="py-3 pr-3 text-xs tabular-nums text-neutral-500">
                      {timeStr}
                    </td>
                    <td className="py-3 text-right">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-medium ${statusStyle.bg} ${statusStyle.text}`}
                      >
                        {VISIT_STATUS_LABELS[visit.status] || visit.status}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
