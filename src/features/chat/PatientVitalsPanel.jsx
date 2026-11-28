import { getInitials, formatShortDate } from '@/utils/formatters';
import { VISIT_STATUS_LABELS } from '@/utils/constants';

/**
 * PatientVitalsPanel — Right pane of Consultations split-screen.
 * Displays Student info, Tanda Vital Terakhir, Riwayat, and End Summary card.
 */
export default function PatientVitalsPanel({
  consultation,
  patientHistory = [],
  canCloseConsultation,
  onOpenEndSummary,
}) {
  if (!consultation) {
    return (
      <div className="hidden border-l border-border p-5 lg:block">
        <p className="text-xs text-neutral-400">
          Informasi tanda vital santri akan muncul di sini.
        </p>
      </div>
    );
  }

  const visit = consultation.visit;
  const student = visit?.students;
  const isActive = consultation.status === 'active';

  return (
    <div className="flex h-full flex-col justify-between border-t border-border p-5 lg:border-t-0 lg:border-l">
      <div className="space-y-5">
        {/* Student Identity */}
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-sage-100 text-sm font-semibold text-sage-700">
            {getInitials(student?.full_name)}
          </div>
          <h3 className="mt-2.5 text-sm font-semibold text-neutral-900">
            {student?.full_name || 'Santri'}
          </h3>
          <p className="mt-0.5 text-[11px] text-neutral-500">
            NIS {student?.nis || '—'} · {student?.class_name || '—'} ·{' '}
            {student?.dorm_room || '—'}
          </p>
        </div>

        {/* Tanda Vital Terakhir */}
        <div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">
            Tanda Vital Terakhir
          </p>
          <div className="mt-2.5 grid grid-cols-2 gap-2.5">
            <div className="rounded-xl border border-border bg-canvas/50 p-3">
              <p className="text-[11px] text-neutral-400">Suhu</p>
              <p className="mt-0.5 font-serif text-lg font-semibold tabular-nums text-neutral-900">
                {visit?.vital_temp ? `${visit.vital_temp}°` : '—'}
              </p>
            </div>
            <div className="rounded-xl border border-border bg-canvas/50 p-3">
              <p className="text-[11px] text-neutral-400">Tensi</p>
              <p className="mt-0.5 font-serif text-lg font-semibold tabular-nums text-neutral-900">
                {visit?.vital_bp || '—'}
              </p>
            </div>
          </div>
        </div>

        {/* Riwayat */}
        <div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">
            Riwayat Kunjungan
          </p>
          {patientHistory.length === 0 ? (
            <p className="mt-2 text-xs text-neutral-400">
              Tidak ada riwayat kunjungan sebelumnya.
            </p>
          ) : (
            <div className="mt-2 space-y-2">
              {patientHistory.slice(0, 4).map((h) => (
                <div key={h.id} className="text-xs">
                  <p className="truncate font-medium text-neutral-800">
                    {h.symptoms}
                  </p>
                  <p className="text-[11px] text-neutral-400">
                    {VISIT_STATUS_LABELS[h.status] || h.status} —{' '}
                    {h.check_in_time ? formatShortDate(h.check_in_time) : '—'}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* End Summary Card */}
      <div className="mt-6 rounded-xl border border-border bg-canvas/70 p-4">
        <p className="text-xs font-semibold text-neutral-900">End Summary</p>

        {isActive ? (
          <>
            <ul className="mt-2 space-y-1 text-[11px] text-neutral-500">
              <li>• Saran Pemberian Obat *</li>
              <li>• Saran Perlakuan *</li>
            </ul>
            <p className="mt-2 text-[11px] text-neutral-400">
              Wajib diisi dokter untuk menutup sesi.
            </p>
            {canCloseConsultation && (
              <button
                type="button"
                onClick={onOpenEndSummary}
                className="mt-3 w-full rounded-xl bg-sage-500 py-2 text-xs font-semibold text-white transition-colors hover:bg-sage-600"
              >
                Isi End Summary &amp; Tutup Sesi
              </button>
            )}
          </>
        ) : (
          <div className="mt-2 space-y-1.5 text-[11px] text-neutral-600">
            <p>
              <strong className="text-neutral-800">Obat:</strong>{' '}
              {consultation.summary_meds || '—'}
            </p>
            <p>
              <strong className="text-neutral-800">Perlakuan:</strong>{' '}
              {consultation.summary_treatment || '—'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
