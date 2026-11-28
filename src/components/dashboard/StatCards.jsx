import { Users, BedDouble, MessageCircle, AlertTriangle } from 'lucide-react';

/**
 * StatCards: 4 main KPI cards on the Dashboard.
 */
export default function StatCards({
  todayCount = 0,
  yesterdayDelta = 0,
  inUksCount = 0,
  bedCapacity = 8,
  activeConsultCount = 0,
  liveChatCount = 0,
  openQuestionCount = 0,
  criticalMedicines = [],
  loading = false,
}) {
  const deltaText =
    yesterdayDelta >= 0
      ? `+${yesterdayDelta} dibanding kemarin`
      : `${yesterdayDelta} dibanding kemarin`;

  const criticalNames =
    criticalMedicines.length > 0
      ? criticalMedicines
          .slice(0, 4)
          .map((m) => m.name.split(' ')[0])
          .join(', ')
      : 'Semua stok aman';

  const cards = [
    {
      label: 'Pasien sakit hari ini',
      value: todayCount,
      subtitle: deltaText,
      icon: Users,
      iconBg: 'bg-sage-100 text-sage-700',
      alert: false,
    },
    {
      label: 'Dirawat di UKS',
      value: null,
      subtitle: null,
      labelOnly: true,
      icon: BedDouble,
      iconBg: 'bg-sage-100 text-sage-700',
      alert: false,
    },
    {
      label: 'Konsultasi aktif',
      value: activeConsultCount,
      subtitle: `${liveChatCount} live chat · ${openQuestionCount} open question`,
      icon: MessageCircle,
      iconBg: 'bg-sage-100 text-sage-700',
      alert: false,
    },
    {
      label: 'Stok obat kritis',
      value: criticalMedicines.length,
      subtitle: criticalNames,
      icon: AlertTriangle,
      iconBg:
        criticalMedicines.length > 0
          ? 'bg-status-offline-bg text-status-offline'
          : 'bg-sage-100 text-sage-700',
      alert: criticalMedicines.length > 0,
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className={`rounded-2xl border border-border bg-surface p-5 shadow-xs transition-shadow hover:shadow-sm ${
              card.labelOnly ? 'flex flex-col justify-between' : ''
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <p
                className={
                  card.labelOnly
                    ? 'font-serif text-lg font-semibold text-neutral-900'
                    : 'text-xs font-medium text-neutral-500'
                }
              >
                {card.label}
              </p>
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${card.iconBg}`}
              >
                <Icon className="h-4 w-4" />
              </div>
            </div>

            {!card.labelOnly && (
              <>
                {loading ? (
                  <div className="mt-3 h-8 w-20 animate-pulse rounded-lg bg-canvas" />
                ) : (
                  <p
                    className={`mt-2 font-serif text-3xl font-semibold tabular-nums ${
                      card.alert ? 'text-status-offline' : 'text-neutral-900'
                    }`}
                  >
                    {card.value}
                  </p>
                )}

                <p className="mt-1.5 truncate text-xs text-neutral-500">
                  {card.subtitle}
                </p>
              </>
            )}
          </div>
        );
      })}
    </div>
  );
}
