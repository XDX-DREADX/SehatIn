import { Plus, MessageCircle, HelpCircle, Trash2, CheckSquare, Square } from 'lucide-react';
import { getInitials } from '@/utils/formatters';

/**
 * SessionList — Left pane of Consultations split-screen.
 * Segmented tabs: Live Chat | Open Question + "+ Open Question" button + Single/Bulk Delete History action.
 */
export default function SessionList({
  sessions = [],
  activeTab,
  onTabChange,
  selectedId,
  onSelect,
  canOpenQuestion,
  onOpenNewQuestion,
  canDelete = false,
  checkedIds = [],
  onToggleCheck,
  onToggleSelectAll,
  onRequestDeleteSelected,
  onRequestDelete,
  loading = false,
}) {
  const allChecked = sessions.length > 0 && checkedIds.length === sessions.length;
  return (
    <div className="flex h-full flex-col border-b border-border lg:border-r lg:border-b-0">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border p-4">
        <h2 className="font-serif text-base font-semibold text-neutral-900">
          Sesi
        </h2>
        {canOpenQuestion && (
          <button
            type="button"
            onClick={onOpenNewQuestion}
            className="inline-flex items-center gap-1 rounded-lg bg-sage-500 px-2.5 py-1.5 text-[11px] font-semibold text-white transition-colors hover:bg-sage-600"
          >
            <Plus className="h-3.5 w-3.5" />
            Open Question
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="grid grid-cols-2 gap-1 border-b border-border bg-canvas/50 p-2">
        <button
          type="button"
          onClick={() => onTabChange('live_chat')}
          className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-medium transition-colors ${activeTab === 'live_chat'
              ? 'bg-surface text-neutral-900 shadow-xs'
              : 'text-neutral-500 hover:text-neutral-800'
            }`}
        >
          <MessageCircle className="h-3.5 w-3.5" />
          Live Chat
        </button>
        <button
          type="button"
          onClick={() => onTabChange('open_question')}
          className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-medium transition-colors ${activeTab === 'open_question'
              ? 'bg-surface text-neutral-900 shadow-xs'
              : 'text-neutral-500 hover:text-neutral-800'
            }`}
        >
          <HelpCircle className="h-3.5 w-3.5" />
          Open Question
        </button>
      </div>

      {/* Bulk Select & Delete Bar */}
      {canDelete && sessions.length > 0 && (
        <div className="flex items-center justify-between gap-2 border-b border-border bg-surface px-3.5 py-2">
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
            className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2 py-1 text-[11px] font-semibold text-red-600 transition-colors hover:bg-red-100/70 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Trash2 className="h-3 w-3" />
            Hapus Terpilih ({checkedIds.length})
          </button>
        </div>
      )}

      {/* Session Cards */}
      <div className="flex-1 divide-y divide-border/60 overflow-y-auto">
        {loading ? (
          <div className="space-y-2 p-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-16 animate-pulse rounded-xl bg-canvas" />
            ))}
          </div>
        ) : sessions.length === 0 ? (
          <div className="p-6 text-center text-xs text-neutral-400">
            Belum ada sesi {activeTab === 'live_chat' ? 'Live Chat' : 'Open Question'}.
          </div>
        ) : (
          sessions.map((s) => {
            const student = s.visit?.students;
            const isSelected = s.id === selectedId;
            const isChecked = checkedIds.includes(s.id);
            const isActive = s.status === 'active';
            const timeStr = s.started_at
              ? new Date(s.started_at).toLocaleTimeString('id-ID', {
                hour: '2-digit',
                minute: '2-digit',
              })
              : '';

            return (
              <div
                key={s.id}
                role="button"
                tabIndex={0}
                onClick={() => onSelect(s)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelect(s);
                  }
                }}
                className={`group flex w-full cursor-pointer items-start gap-2.5 p-3.5 text-left transition-colors ${isSelected ? 'bg-sage-50/80' : 'hover:bg-canvas/60'
                  }`}
              >
                {canDelete && (
                  <button
                    type="button"
                    aria-label={`Pilih ${student?.full_name || 'sesi'}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleCheck?.(s.id);
                    }}
                    className="mt-2 shrink-0 text-neutral-400 transition-colors hover:text-sage-600"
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
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-xs font-semibold text-neutral-900">
                      {student?.full_name || 'Santri'}
                    </p>
                    <span className="shrink-0 text-[10px] tabular-nums text-neutral-400">
                      {timeStr}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-[11px] text-neutral-500">
                    {s.open_question || s.visit?.symptoms || 'Konsultasi UKS'}
                  </p>
                  <div className="mt-1.5 flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium ${isActive
                          ? 'bg-status-online-bg text-status-online'
                          : 'bg-canvas text-neutral-500'
                        }`}
                    >
                      {isActive && (
                        <span className="h-1.5 w-1.5 rounded-full bg-status-online" />
                      )}
                      {isActive ? 'Live' : 'Selesai'}
                    </span>

                    {canDelete && (
                      <button
                        type="button"
                        title="Hapus Riwayat Konsultasi"
                        aria-label="Hapus Riwayat Konsultasi"
                        onClick={(e) => {
                          e.stopPropagation();
                          onRequestDelete?.(s);
                        }}
                        className="rounded-md p-1 text-neutral-400 opacity-70 transition-colors hover:bg-red-50 hover:text-red-600 group-hover:opacity-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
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
