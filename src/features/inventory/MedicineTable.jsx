import { Minus, Plus } from 'lucide-react';

function isExpiringSoon(dateStr) {
  if (!dateStr) return false;
  const diffDays = (new Date(dateStr) - new Date()) / (1000 * 60 * 60 * 24);
  return diffDays <= 30;
}

function formatMonthYear(dateStr) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('id-ID', {
    month: 'short',
    year: 'numeric',
  });
}

/**
 * MedicineTable — Complete inventory table.
 * Actions (+, -, Update) are strictly active ONLY when canEdit === true (Admin UKS & Dokter).
 */
export default function MedicineTable({
  medicines = [],
  loading = false,
  canEdit = false,
  onAdjustStock,
  onOpenUpdate,
}) {
  if (loading) {
    return (
      <div className="space-y-3 rounded-2xl border border-border bg-surface p-5">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="h-12 animate-pulse rounded-xl bg-canvas" />
        ))}
      </div>
    );
  }

  if (medicines.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-surface py-14 text-center text-sm text-neutral-400">
        Tidak ada item obat yang ditemukan.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-xs">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-border bg-canvas/50 text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
              <th className="px-5 py-3">Nama Obat</th>
              <th className="px-4 py-3">Kategori</th>
              <th className="px-4 py-3">Stok</th>
              <th className="px-4 py-3">Kedaluwarsa</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-5 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {medicines.map((med) => {
              const current = med.current_stock ?? 0;
              const min = med.min_stock ?? 0;
              const isCritical = current <= min;
              const expiring = isExpiringSoon(med.expiry_date);
              const maxScale = Math.max(min * 2, current, 1);
              const barPct = Math.min(100, Math.round((current / maxScale) * 100));

              return (
                <tr key={med.id} className="transition-colors hover:bg-canvas/40">
                  <td className="px-5 py-3.5">
                    <p className="text-xs font-semibold text-neutral-900">
                      {med.name}
                    </p>
                    <p className="font-mono text-[11px] text-neutral-400">
                      {med.kode_obat}
                    </p>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-neutral-600">
                    {med.category || '—'}
                  </td>
                  <td className="min-w-[160px] px-4 py-3.5">
                    <div className="flex items-baseline gap-1.5 text-xs">
                      <span className="font-semibold tabular-nums text-neutral-900">
                        {current}
                      </span>
                      <span className="text-neutral-500">{med.unit || 'unit'}</span>
                      <span className="text-[11px] text-neutral-400">
                        · min {min}
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-32 overflow-hidden rounded-full bg-canvas">
                      <div
                        className={`h-full rounded-full transition-all ${
                          isCritical ? 'bg-status-offline' : 'bg-sage-500'
                        }`}
                        style={{ width: `${Math.max(8, barPct)}%` }}
                      />
                    </div>
                  </td>
                  <td
                    className={`px-4 py-3.5 text-xs tabular-nums ${
                      expiring ? 'font-semibold text-status-offline' : 'text-neutral-600'
                    }`}
                  >
                    {formatMonthYear(med.expiry_date)}
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                        isCritical
                          ? 'bg-status-offline-bg text-status-offline'
                          : 'bg-status-online-bg text-status-online'
                      }`}
                    >
                      {isCritical ? 'Kritis' : 'Aman'}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        disabled={!canEdit || current <= 0}
                        onClick={() => onAdjustStock?.(med, -1)}
                        title={
                          canEdit
                            ? 'Kurangi stok 1'
                            : 'Hanya Admin UKS dan Dokter yang dapat mengubah stok'
                        }
                        className="flex h-7 w-7 items-center justify-center rounded-lg border border-border bg-surface text-neutral-600 transition-colors hover:bg-canvas disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={!canEdit}
                        onClick={() => onAdjustStock?.(med, 1)}
                        title={
                          canEdit
                            ? 'Tambah stok 1'
                            : 'Hanya Admin UKS dan Dokter yang dapat mengubah stok'
                        }
                        className="flex h-7 w-7 items-center justify-center rounded-lg border border-border bg-surface text-neutral-600 transition-colors hover:bg-canvas disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={!canEdit}
                        onClick={() => onOpenUpdate?.(med)}
                        title={
                          canEdit
                            ? 'Update detail & stok obat'
                            : 'Hanya Admin UKS dan Dokter yang dapat mengubah stok'
                        }
                        className="rounded-lg bg-sage-500 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-sage-600 disabled:cursor-not-allowed disabled:bg-neutral-200 disabled:text-neutral-400"
                      >
                        Update
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
