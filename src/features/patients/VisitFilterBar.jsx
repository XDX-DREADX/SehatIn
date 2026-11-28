import { Search, ArrowUpDown, GraduationCap } from 'lucide-react';
import { VISIT_STATUS, VISIT_STATUS_LABELS } from '@/utils/constants';

/**
 * VisitFilterBar — Search input, class filter, sort toggle, and status filter tabs with counts.
 */
export default function VisitFilterBar({
  search,
  onSearchChange,
  selectedClass = 'Semua',
  onClassChange,
  classOptions = [],
  sortDesc,
  onToggleSort,
  activeStatus,
  onStatusChange,
  statusCounts = {},
}) {
  return (
    <div className="space-y-3">
      {/* Search + Class + Sort Row */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Cari nama santri, NIS, kelas, atau keluhan..."
            className="w-full rounded-xl border border-border bg-surface py-2.5 pl-10 pr-4 text-sm text-neutral-800 placeholder:text-neutral-400 focus:border-sage-500 focus:outline-none focus:ring-2 focus:ring-sage-500/20"
          />
        </div>

        {onClassChange && (
          <div className="relative shrink-0">
            <GraduationCap className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-sage-600" />
            <select
              value={selectedClass}
              onChange={(e) => onClassChange(e.target.value)}
              aria-label="Filter kelas"
              className="w-full rounded-xl border border-border bg-surface py-2.5 pl-9 pr-8 text-xs font-medium text-neutral-700 focus:border-sage-500 focus:outline-none sm:w-auto"
            >
              <option value="Semua">Semua Kelas</option>
              {classOptions.map((cls) => (
                <option key={cls} value={cls}>
                  {cls}
                </option>
              ))}
            </select>
          </div>
        )}

        <button
          type="button"
          onClick={onToggleSort}
          className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-border bg-surface px-4 py-2.5 text-xs font-medium text-neutral-700 transition-colors hover:bg-canvas"
        >
          <ArrowUpDown className="h-3.5 w-3.5 text-sage-600" />
          <span>{sortDesc ? 'Terbaru → Terlama' : 'Terlama → Terbaru'}</span>
        </button>
      </div>

      {/* Status Tabs */}
      <div className="flex flex-wrap items-center gap-1.5">
        {VISIT_STATUS.map((status) => {
          const isActive = activeStatus === status;
          const label = status === 'Semua' ? 'Semua' : VISIT_STATUS_LABELS[status] || status;
          const count = statusCounts[status] ?? 0;

          return (
            <button
              key={status}
              type="button"
              onClick={() => onStatusChange(status)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                isActive
                  ? 'bg-neutral-900 text-surface'
                  : 'border border-border bg-surface text-neutral-600 hover:bg-sage-50 hover:text-sage-700'
              }`}
            >
              <span>{label}</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] tabular-nums ${
                  isActive ? 'bg-surface/20 text-surface' : 'bg-canvas text-neutral-500'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
