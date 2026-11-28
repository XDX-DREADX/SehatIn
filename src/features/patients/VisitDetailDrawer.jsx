import { useState, useEffect, useRef } from 'react';
import { X, Loader2, Thermometer, Activity } from 'lucide-react';
import AnimatedModal from '@/components/ui/AnimatedModal';
import { supabase } from '@/lib/supabase/client';
import { VISIT_STATUS_LABELS, VISIT_STATUS_COLORS } from '@/utils/constants';
import { formatDateID, formatTimeWIB, getInitials } from '@/utils/formatters';

/**
 * VisitDetailDrawer — View visit details & update status (Admin UKS / Dokter).
 */
export default function VisitDetailDrawer({ visit, onClose, canEdit, onUpdated }) {
  const [status, setStatus] = useState(visit?.status || 'observasi');
  const [saving, setSaving] = useState(false);

  const lastVisitRef = useRef(visit);
  if (visit) lastVisitRef.current = visit;
  const activeVisit = visit || lastVisitRef.current;

  useEffect(() => {
    if (visit) setStatus(visit.status);
  }, [visit]);

  const student = activeVisit?.students;
  const statusStyle = VISIT_STATUS_COLORS[activeVisit?.status] || VISIT_STATUS_COLORS.observasi;

  const handleSaveStatus = async () => {
    if (!activeVisit) return;
    setSaving(true);
    try {
      const updates = {
        status,
        handled_time: new Date().toISOString(),
      };
      const { error } = await supabase
        .from('visits')
        .update(updates)
        .eq('id', activeVisit.id);
      if (error) throw error;
      onUpdated?.();
      onClose();
    } catch (err) {
      console.error('[VisitDetailDrawer] update error:', err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <AnimatedModal
      open={Boolean(visit)}
      onClose={onClose}
      variant="drawer"
      className="flex h-full w-full max-w-md flex-col justify-between border-l border-border bg-surface p-6 shadow-2xl"
    >
      {activeVisit && (
        <>
          <div className="overflow-y-auto">
            <div className="flex items-start justify-between">
              <div>
                <p className="font-mono text-xs text-neutral-400">
                  KJ-{activeVisit.id.slice(0, 6).toUpperCase()}
                </p>
                <h2 className="mt-1 font-serif text-xl font-semibold text-neutral-900">
                  Detail Kunjungan
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg p-1.5 text-neutral-400 hover:bg-canvas hover:text-neutral-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Student Card */}
            <div className="mt-5 flex items-center gap-3 rounded-xl border border-border bg-canvas/60 p-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-sage-500 text-sm font-semibold text-white">
                {getInitials(student?.full_name)}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-neutral-900">
                  {student?.full_name || 'Santri'}
                </p>
                <p className="text-xs text-neutral-500">
                  NIS {student?.nis || '—'} · {student?.class_name || '—'} · {student?.dorm_room || '—'}
                </p>
              </div>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${statusStyle.bg} ${statusStyle.text}`}
              >
                {VISIT_STATUS_LABELS[activeVisit.status] || activeVisit.status}
              </span>
            </div>

            {/* Vitals */}
            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-border p-3.5">
                <div className="flex items-center gap-1.5 text-xs text-neutral-400">
                  <Thermometer className="h-3.5 w-3.5 text-sage-600" />
                  Suhu Tubuh
                </div>
                <p className="mt-1 font-serif text-xl font-semibold tabular-nums text-neutral-900">
                  {activeVisit.vital_temp ? `${activeVisit.vital_temp}°C` : '—'}
                </p>
              </div>
              <div className="rounded-xl border border-border p-3.5">
                <div className="flex items-center gap-1.5 text-xs text-neutral-400">
                  <Activity className="h-3.5 w-3.5 text-sage-600" />
                  Tekanan Darah
                </div>
                <p className="mt-1 font-serif text-xl font-semibold tabular-nums text-neutral-900">
                  {activeVisit.vital_bp || '—'}
                </p>
              </div>
            </div>

            {/* Info */}
            <div className="mt-5 space-y-3 text-sm">
              <div>
                <p className="text-xs font-medium text-neutral-400">Keluhan</p>
                <p className="mt-1 text-neutral-800">{activeVisit.symptoms}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-neutral-400">Waktu Masuk</p>
                <p className="mt-1 text-xs text-neutral-700">
                  {activeVisit.check_in_time
                    ? `${formatDateID(activeVisit.check_in_time)} · ${formatTimeWIB(activeVisit.check_in_time)}`
                    : '—'}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-neutral-400">Kontak Orang Tua</p>
                <p className="mt-1 text-xs tabular-nums text-neutral-700">
                  {student?.parent_contact || '—'}
                </p>
              </div>
            </div>

            {/* Update Status */}
            {canEdit && (
              <div className="mt-6 border-t border-border pt-5">
                <label className="mb-1.5 block text-xs font-medium text-neutral-700">
                  Perbarui Status Kunjungan
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm text-neutral-900 focus:border-sage-500 focus:outline-none"
                >
                  {Object.entries(VISIT_STATUS_LABELS).map(([val, label]) => (
                    <option key={val} value={val}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2 border-t border-border pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-border px-4 py-2 text-xs font-medium text-neutral-600 hover:bg-canvas"
            >
              Tutup
            </button>
            {canEdit && (
              <button
                type="button"
                disabled={saving || status === activeVisit.status}
                onClick={handleSaveStatus}
                className="inline-flex items-center gap-1.5 rounded-xl bg-sage-500 px-5 py-2 text-xs font-semibold text-white hover:bg-sage-600 disabled:opacity-50"
              >
                {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Simpan Status
              </button>
            )}
          </div>
        </>
      )}
    </AnimatedModal>
  );
}
