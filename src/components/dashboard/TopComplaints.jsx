import { useMemo } from 'react';

const COMPLAINT_GROUPS = [
  { label: 'Demam & flu', keywords: ['demam', 'flu', 'panas', 'batuk', 'pilek', 'ispa'] },
  { label: 'Gangguan pencernaan', keywords: ['perut', 'mual', 'diare', 'maag', 'muntah', 'dispepsia'] },
  { label: 'Sakit kepala', keywords: ['kepala', 'pusing', 'migrain'] },
  { label: 'Cedera olahraga', keywords: ['keseleo', 'luka', 'memar', 'cedera', 'sprain', 'terkilir'] },
  { label: 'Alergi kulit', keywords: ['gatal', 'alergi', 'ruam', 'kulit', 'dermatitis'] },
];

/**
 * TopComplaints — Horizontal progress bar breakdown of symptoms.
 */
export default function TopComplaints({ visits = [] }) {
  const { items, maxCount, topInsight } = useMemo(() => {
    const counts = {
      'Demam & flu': 0,
      'Gangguan pencernaan': 0,
      'Sakit kepala': 0,
      'Cedera olahraga': 0,
      'Alergi kulit': 0,
      Lainnya: 0,
    };

    visits.forEach((v) => {
      const text = (v.symptoms || '').toLowerCase();
      const matched = COMPLAINT_GROUPS.find((g) =>
        g.keywords.some((kw) => text.includes(kw))
      );
      if (matched) {
        counts[matched.label] += 1;
      } else if (text.trim()) {
        counts.Lainnya += 1;
      }
    });

    const sorted = Object.entries(counts)
      .map(([label, count]) => ({ label, count }))
      .sort((a, b) => b.count - a.count);

    const max = Math.max(1, sorted[0]?.count || 1);
    const highest = sorted[0];

    const insight =
      highest && highest.count > 0
        ? `Keluhan terbanyak: ${highest.label} (${highest.count} kasus tercatat).`
        : 'Belum ada lonjakan keluhan yang tercatat.';

    return { items: sorted, maxCount: max, topInsight: insight };
  }, [visits]);

  return (
    <div className="flex h-full flex-col justify-between rounded-2xl border border-border bg-surface p-5 shadow-xs">
      <div>
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-lg font-semibold text-neutral-900">
            Keluhan Terbanyak
          </h2>
          <span className="text-xs text-neutral-400">Tercatat</span>
        </div>

        <div className="mt-5 space-y-3.5">
          {items.map((item) => {
            const pct = Math.round((item.count / maxCount) * 100);
            return (
              <div key={item.label}>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="font-medium text-neutral-700">{item.label}</span>
                  <span className="font-semibold tabular-nums text-neutral-900">
                    {item.count}
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-canvas">
                  <div
                    className="h-full rounded-full bg-sage-500 transition-all duration-300"
                    style={{ width: `${item.count > 0 ? Math.max(8, pct) : 0}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-5 rounded-xl bg-sage-100/70 px-3.5 py-2.5 text-xs text-sage-800">
        {topInsight}
      </div>
    </div>
  );
}
