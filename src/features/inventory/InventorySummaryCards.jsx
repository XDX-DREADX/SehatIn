/**
 * InventorySummaryCards — 4 KPI cards at top of Data Obat.
 */
export default function InventorySummaryCards({
  totalItems = 0,
  criticalCount = 0,
  expiringSoonCount = 0,
  sessionMovements = 0,
}) {
  const cards = [
    { label: 'Total item', value: totalItems, alert: false },
    { label: 'Stok kritis', value: criticalCount, alert: criticalCount > 0 },
    { label: 'Kedaluwarsa ≤30 hari', value: expiringSoonCount, alert: false },
    { label: 'Perubahan sesi ini', value: sessionMovements, alert: false },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {cards.map((c) => (
        <div
          key={c.label}
          className="rounded-2xl border border-border bg-surface p-4 shadow-xs sm:p-5"
        >
          <p className="text-xs font-medium text-neutral-500">{c.label}</p>
          <p
            className={`mt-2 font-serif text-2xl font-semibold tabular-nums sm:text-3xl ${
              c.alert ? 'text-status-offline' : 'text-neutral-900'
            }`}
          >
            {c.value}
          </p>
        </div>
      ))}
    </div>
  );
}
