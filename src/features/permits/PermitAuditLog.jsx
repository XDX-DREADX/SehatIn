import { formatShortDate } from '@/utils/formatters';

function formatLogTime(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  const datePart = d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
  const timePart = d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
  return `${datePart} · ${timePart}`;
}

/**
 * PermitAuditLog — Chronological audit trail derived from return_permits fields.
 */
export default function PermitAuditLog({ permit }) {
  if (!permit) return null;

  const events = [];

  // Step 1: Doctor submitted
  events.push({
    label: `${permit.doctor?.full_name || 'Dokter'} mengajukan izin`,
    time: formatLogTime(permit.created_at),
    tone: 'sage',
  });

  // Step 2: Wali Kelas approved
  if (
    permit.approved_by_wali ||
    ['pending_kesiswaan', 'pending_tu', 'approved'].includes(permit.status)
  ) {
    events.push({
      label: `${permit.wali_approver?.full_name || 'Wali Kelas'} menyetujui izin`,
      time: formatLogTime(permit.updated_at),
      tone: 'sage',
    });
  }

  // Step 3: Kesiswaan approved
  if (
    permit.approved_by_kesiswaan ||
    ['pending_tu', 'approved'].includes(permit.status)
  ) {
    events.push({
      label: `${permit.kesiswaan_approver?.full_name || 'Kesiswaan'} menyetujui izin`,
      time: formatLogTime(permit.updated_at),
      tone: 'sage',
    });
  }

  // Step 4: Tata Usaha printed
  if (permit.printed_by_tu || permit.status === 'approved') {
    events.push({
      label: `${permit.tu_printer?.full_name || 'Tata Usaha'} mencetak surat izin`,
      time: formatLogTime(permit.updated_at),
      tone: 'sage',
    });
  }

  // Rejected
  if (permit.status === 'rejected') {
    events.push({
      label: 'Pengajuan izin dikembalikan / ditolak',
      time: formatLogTime(permit.updated_at),
      tone: 'red',
    });
  }

  // Approved (final) — santri diizinkan pulang
  if (permit.status === 'approved') {
    events.push({
      label: `Santri telah pulang (${formatShortDate(permit.return_date)})`,
      time: formatLogTime(permit.updated_at),
      tone: 'sage',
    });
  }

  return (
    <div>
      <p className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">
        Log Aktivitas
      </p>

      <div className="mt-3 space-y-3">
        {events.map((ev, idx) => (
          <div key={idx} className="flex items-start gap-2.5 text-xs">
            <span
              className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                ev.tone === 'red' ? 'bg-status-offline' : 'bg-sage-500'
              }`}
            />
            <div>
              <p className="font-medium text-neutral-800">{ev.label}</p>
              <p className="text-[11px] tabular-nums text-neutral-400">{ev.time}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
