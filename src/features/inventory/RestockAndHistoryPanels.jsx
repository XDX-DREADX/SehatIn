import { ArrowUp, ArrowDown } from 'lucide-react';

/**
 * RestockAndHistoryPanels — Bottom 2-column summary panels:
 * Left: Perlu Restock (current_stock <= min_stock)
 * Right: Riwayat Perubahan (session adjustments)
 */
export default function RestockAndHistoryPanels({
  criticalMedicines = [],
  changeLog = [],
}) {
  return (
    <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
      {/* Perlu Restock */}
      <div className="rounded-2xl border border-border bg-surface p-5 shadow-xs">
        <h3 className="font-serif text-base font-semibold text-neutral-900">
          Perlu Restock
        </h3>

        {criticalMedicines.length === 0 ? (
          <p className="mt-4 text-xs text-neutral-400">
            Semua stok obat berada di atas batas minimum.
          </p>
        ) : (
          <div className="mt-3 divide-y divide-border/60">
            {criticalMedicines.map((med) => (
              <div
                key={med.id}
                className="flex items-center justify-between py-2.5 text-xs"
              >
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-status-offline" />
                  <span className="font-medium text-neutral-800">{med.name}</span>
                </div>
                <span className="font-semibold tabular-nums text-neutral-700">
                  {med.current_stock ?? 0}/{med.min_stock ?? 0}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Riwayat Perubahan */}
      <div className="rounded-2xl border border-border bg-surface p-5 shadow-xs">
        <h3 className="font-serif text-base font-semibold text-neutral-900">
          Riwayat Perubahan
        </h3>

        {changeLog.length === 0 ? (
          <p className="mt-4 text-xs text-neutral-400">
            Belum ada perubahan stok pada sesi ini. Gunakan tombol +, -, atau Update untuk mencatat perubahan.
          </p>
        ) : (
          <div className="mt-3 divide-y divide-border/60">
            {changeLog.slice(0, 6).map((entry) => {
              const isPositive = entry.delta > 0;
              return (
                <div
                  key={entry.id}
                  className="flex items-center gap-3 py-2.5 text-xs"
                >
                  <div
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                      isPositive
                        ? 'bg-status-online-bg text-status-online'
                        : 'bg-status-offline-bg text-status-offline'
                    }`}
                  >
                    {isPositive ? (
                      <ArrowDown className="h-3.5 w-3.5" />
                    ) : (
                      <ArrowUp className="h-3.5 w-3.5" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-neutral-800">
                      {entry.medicineName}{' '}
                      <span
                        className={`font-semibold tabular-nums ${
                          isPositive ? 'text-status-online' : 'text-status-offline'
                        }`}
                      >
                        {isPositive ? `+${entry.delta}` : entry.delta}
                      </span>
                    </p>
                    <p className="text-[11px] text-neutral-400">
                      {entry.actor} · {entry.time}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
