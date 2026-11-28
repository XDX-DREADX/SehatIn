import { getInitials, formatShortDate } from '@/utils/formatters';
import { PERMIT_STATUS_LABELS } from '@/utils/constants';
import PermitStepper from './PermitStepper';
import PermitAuditLog from './PermitAuditLog';

/**
 * PermitDetailCard — Right-pane detail view for a return permit.
 */
export default function PermitDetailCard({ permit, actionSlot }) {
  if (!permit) {
    return (
      <div className="flex min-h-[460px] items-center justify-center rounded-2xl border border-dashed border-border bg-surface p-8 text-sm text-neutral-400">
        Pilih salah satu pengajuan izin di sebelah kiri untuk melihat detail &amp; stepper persetujuan.
      </div>
    );
  }

  const student = permit.visit?.students;
  const waliName = student?.wali_kelas?.full_name || 'Wali Kelas';
  const shortCode = `IZN-${permit.id.slice(0, 6).toUpperCase()}`;

  return (
    <div className="rounded-2xl border border-border bg-surface p-6 shadow-xs">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-5">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-sage-100 text-sm font-semibold text-sage-700">
            {getInitials(student?.full_name)}
          </div>
          <div>
            <p className="font-mono text-xs text-neutral-400">{shortCode}</p>
            <h2 className="font-serif text-xl font-semibold text-neutral-900">
              {student?.full_name || 'Santri'}
            </h2>
            <p className="text-xs text-neutral-500">
              {student?.class_name || '—'} · {student?.dorm_room || '—'} · Wali:{' '}
              {waliName}
            </p>
          </div>
        </div>

        <span className="rounded-full bg-sage-100 px-3 py-1 text-xs font-medium text-sage-800">
          {PERMIT_STATUS_LABELS[permit.status] || permit.status}
        </span>
      </div>

      {/* Visual Stepper */}
      <div className="border-b border-border py-2">
        <PermitStepper status={permit.status} />
      </div>

      {/* Role Action Panel */}
      {actionSlot && <div className="my-5">{actionSlot}</div>}

      {/* Bottom Details + Audit Trail */}
      <div className="mt-5 grid grid-cols-1 gap-6 border-t border-border pt-5 lg:grid-cols-12">
        <div className="grid grid-cols-1 gap-4 text-xs sm:grid-cols-2 lg:col-span-7">
          <div>
            <p className="text-neutral-400">Dokter pengaju</p>
            <p className="mt-0.5 font-semibold text-neutral-900">
              {permit.doctor?.full_name || 'Dokter Mitra'}
            </p>
          </div>
          <div>
            <p className="text-neutral-400">Keluhan Kunjungan</p>
            <p className="mt-0.5 font-semibold text-neutral-900">
              {permit.visit?.symptoms || '—'}
            </p>
          </div>
          <div className="sm:col-span-2">
            <p className="text-neutral-400">Alasan medis</p>
            <p className="mt-0.5 leading-relaxed text-neutral-800">
              {permit.medical_reason}
            </p>
          </div>
          <div>
            <p className="text-neutral-400">Tanggal pulang</p>
            <p className="mt-0.5 font-semibold tabular-nums text-neutral-900">
              {permit.return_date ? formatShortDate(permit.return_date) : '—'}
            </p>
          </div>
          <div>
            <p className="text-neutral-400">Estimasi kembali</p>
            <p className="mt-0.5 font-semibold tabular-nums text-neutral-900">
              {permit.est_back_date ? formatShortDate(permit.est_back_date) : '—'}
            </p>
          </div>
          <div>
            <p className="text-neutral-400">Penjemput</p>
            <p className="mt-0.5 font-semibold text-neutral-900">
              {permit.pickup_person || '—'}
            </p>
          </div>
          <div>
            <p className="text-neutral-400">Kontak orang tua</p>
            <p className="mt-0.5 font-semibold tabular-nums text-neutral-900">
              {permit.parent_phone || student?.parent_contact || '—'}
            </p>
          </div>
        </div>

        <div className="border-t border-border pt-5 lg:col-span-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
          <PermitAuditLog permit={permit} />
        </div>
      </div>
    </div>
  );
}
