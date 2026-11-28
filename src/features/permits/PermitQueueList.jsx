import { Trash2, CheckSquare, Square } from 'lucide-react';
import { getInitials } from '@/utils/formatters';
import { PERMIT_STATUS_LABELS } from '@/utils/constants';

function getStatusPillClass(status) {
  switch (status) {
    case 'pending_wali':
      return 'bg-sage-100 text-sage-800';
    case 'pending_kesiswaan':
      return 'bg-amber-100 text-amber-800';
    case 'pending_tu':
      return 'bg-sage-200 text-sage-900';
    case 'approved':
      return 'bg-status-online-bg text-status-online';
    case 'rejected':
      return 'bg-status-offline-bg text-status-offline';
    default:
      return 'bg-canvas text-neutral-600';
  }
}

/**
 * PermitQueueList — Left column queue with dynamic "Menunggu tindakan Anda" counter,
 * plus multi-select checkboxes & bulk delete action for authorized roles.
 */
export default function PermitQueueList({
  permits = [],
  selectedId,
  onSelect,
  pendingActionCount = 0,
  loading = false,
  canDelete = false,
  checkedIds = [],
  onToggleCheck,
  onToggleSelectAll,
  onRequestDeleteSelected,
}) {
  const allChecked = permits.length > 0 && checkedIds.length === permits.length;

  return (
    <div className="flex h-full flex-col rounded-2xl border border-border bg-surface shadow-xs">
      <div className="border-b border-border px-4 py-3.5">
        <p className="text-xs font-medium text-neutral-600">
          Menunggu tindakan Anda:{' '}
          <span className="font-semibold tabular-nums text-neutral-900">
            {pendingActionCount}
          </span>
        </p>

        {canDelete && permits.length > 0 && (
          <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-border/60 pt-2.5">
            <button
              type="button"
              onClick={onToggleSelectAll}
              className="inline-flex items-center gap-1.5 text-[11px] font-medium text-neutral-600 transition-colors hover:text-sage-700"
            >
              {allChecked ? (
                <CheckSquare className="h-3.5 w-3.5 text-sage-600" />
              ) : (
                <Square className="h-3.5 w-3.5 text-neutral-400" />
              )}
              <span>{allChecked ? 'Batal Pilih' : 'Pilih Semua'}</span>
              {checkedIds.length > 0 && (
                <span className="rounded-full bg-sage-100 px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-sage-800">
                  {checkedIds.length}
                </span>
              )}
            </button>

            <button
              type="button"
              disabled={checkedIds.length === 0}
              onClick={onRequestDeleteSelected}
              className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1 text-[11px] font-semibold text-red-600 transition-colors hover:bg-red-100/70 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Trash2 className="h-3 w-3" />
              Hapus Riwayat
            </button>
          </div>
        )}
      </div>

      <div className="flex-1 divide-y divide-border/60 overflow-y-auto">
        {loading ? (
          <div className="space-y-2.5 p-3">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-16 animate-pulse rounded-xl bg-canvas" />
            ))}
          </div>
        ) : permits.length === 0 ? (
          <div className="p-8 text-center text-xs text-neutral-400">
            Belum ada pengajuan izin pulang.
          </div>
        ) : (
          permits.map((permit) => {
            const student = permit.visit?.students;
            const isSelected = permit.id === selectedId;
            const isChecked = checkedIds.includes(permit.id);
            const shortCode = `IZN-${permit.id.slice(0, 6).toUpperCase()}`;

            return (
              <div
                key={permit.id}
                onClick={() => onSelect(permit)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelect(permit);
                  }
                }}
                className={`flex w-full cursor-pointer items-start gap-2.5 p-4 text-left transition-colors ${
                  isSelected ? 'bg-sage-50/80' : 'hover:bg-canvas/50'
                }`}
              >
                {canDelete && (
                  <button
                    type="button"
                    aria-label={`Pilih ${student?.full_name || 'izin'}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleCheck?.(permit.id);
                    }}
                    className="mt-1 shrink-0 text-neutral-400 hover:text-sage-600"
                  >
                    {isChecked ? (
                      <CheckSquare className="h-4 w-4 text-sage-600" />
                    ) : (
                      <Square className="h-4 w-4" />
                    )}
                  </button>
                )}

                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sage-100 text-xs font-semibold text-sage-700">
                  {getInitials(student?.full_name)}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold text-neutral-900">
                    {student?.full_name || 'Santri'}
                  </p>
                  <p className="mt-0.5 truncate text-[11px] text-neutral-500">
                    {permit.medical_reason}
                  </p>
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-medium ${getStatusPillClass(
                        permit.status
                      )}`}
                    >
                      {PERMIT_STATUS_LABELS[permit.status] || permit.status}
                    </span>
                    <span className="font-mono text-[10px] text-neutral-400">
                      {shortCode}
                    </span>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
