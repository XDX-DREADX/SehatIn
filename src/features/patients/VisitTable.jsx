import { useMemo } from 'react';
import { getInitials, relativeTime } from '@/utils/formatters';
import { VISIT_STATUS_COLORS, VISIT_STATUS_LABELS } from '@/utils/constants';

function getDateGroupLabel(isoDate) {
  if (!isoDate) return 'LAINNYA';
  const d = new Date(isoDate);
  const now = new Date();
  const today = now.toISOString().slice(0, 10);
  const yesterdayDate = new Date(now);
  yesterdayDate.setDate(now.getDate() - 1);
  const yesterday = yesterdayDate.toISOString().slice(0, 10);

  const key = d.toISOString().slice(0, 10);
  if (key === today) return 'HARI INI';
  if (key === yesterday) return 'KEMARIN';

  return d
    .toLocaleDateString('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    })
    .toUpperCase();
}

/**
 * VisitTable — Date-grouped table of student visits to UKS.
 */
export default function VisitTable({ visits = [], loading = false, onSelectVisit }) {
  const grouped = useMemo(() => {
    const map = new Map();
    visits.forEach((v) => {
      const label = getDateGroupLabel(v.check_in_time);
      if (!map.has(label)) map.set(label, []);
      map.get(label).push(v);
    });
    return Array.from(map.entries());
  }, [visits]);

  if (loading) {
    return (
      <div className="space-y-3 rounded-2xl border border-border bg-surface p-5">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="h-14 animate-pulse rounded-xl bg-canvas" />
        ))}
      </div>
    );
  }

  if (visits.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-surface py-16 text-center text-sm text-neutral-400">
        Tidak ada kunjungan yang sesuai dengan filter saat ini.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-xs">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-border bg-canvas/50 text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
              <th className="px-4 py-3">No. Kunjungan</th>
              <th className="px-4 py-3">Waktu</th>
              <th className="px-4 py-3">Santri</th>
              <th className="px-4 py-3">Kelas / Kamar</th>
              <th className="px-4 py-3">Keluhan &amp; Vital</th>
              <th className="px-4 py-3">Penangan</th>
              <th className="px-4 py-3 text-right">Status</th>
            </tr>
          </thead>

          {grouped.map(([groupLabel, items]) => (
            <tbody key={groupLabel} className="divide-y divide-border/60">
              <tr className="bg-canvas/70">
                <td
                  colSpan={7}
                  className="px-4 py-2 text-[10px] font-bold uppercase tracking-widest text-neutral-400"
                >
                  {groupLabel}
                </td>
              </tr>

              {items.map((visit) => {
                const student = visit.students;
                const statusStyle =
                  VISIT_STATUS_COLORS[visit.status] || VISIT_STATUS_COLORS.observasi;
                const timeStr = visit.check_in_time
                  ? new Date(visit.check_in_time).toLocaleTimeString('id-ID', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })
                  : '—';
                const shortCode = `KJ-${visit.id.slice(0, 6).toUpperCase()}`;

                return (
                  <tr
                    key={visit.id}
                    onClick={() => onSelectVisit?.(visit)}
                    className="cursor-pointer transition-colors hover:bg-sage-50/40"
                  >
                    <td className="px-4 py-3.5 font-mono text-xs font-medium text-neutral-700">
                      {shortCode}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="text-xs font-medium tabular-nums text-neutral-800">
                        {timeStr}
                      </p>
                      <p className="text-[11px] text-neutral-400">
                        {visit.check_in_time ? relativeTime(visit.check_in_time) : ''}
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sage-100 text-xs font-semibold text-sage-700">
                          {getInitials(student?.full_name)}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-neutral-900">
                            {student?.full_name || 'Santri'}
                          </p>
                          <p className="text-[11px] tabular-nums text-neutral-400">
                            NIS {student?.nis || '—'}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="text-xs font-medium text-neutral-800">
                        {student?.class_name || '—'}
                      </p>
                      <p className="text-[11px] text-neutral-400">
                        {student?.dorm_room || '—'}
                      </p>
                    </td>
                    <td className="max-w-[240px] px-4 py-3.5">
                      <p className="truncate text-xs text-neutral-800">
                        {visit.symptoms}
                      </p>
                      {(visit.vital_temp || visit.vital_bp) && (
                        <p className="mt-0.5 text-[11px] tabular-nums text-neutral-400">
                          {visit.vital_temp ? `${visit.vital_temp}°C` : ''}
                          {visit.vital_temp && visit.vital_bp ? ' · ' : ''}
                          {visit.vital_bp ? `TD ${visit.vital_bp}` : ''}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-neutral-600">
                      {visit.profiles?.full_name || '—'}
                    </td>
                    <td className="px-4 py-3.5 text-right">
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
          ))}
        </table>
      </div>

      <div className="border-t border-border bg-canvas/40 px-4 py-2.5 text-xs text-neutral-500">
        Menampilkan <span className="font-semibold text-neutral-700">{visits.length}</span> kunjungan
      </div>
    </div>
  );
}
