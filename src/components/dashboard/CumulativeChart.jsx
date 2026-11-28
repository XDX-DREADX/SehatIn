import { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { CHART_PERIODS } from '@/utils/constants';
import { useTheme } from '@/context/ThemeContext';

const DAY_NAMES = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

/**
 * CumulativeChart — Combo Bar (Sakit) + Smooth Line (Sembuh) chart.
 * Aggregates data directly from visits records based on Weekly / Monthly / Yearly period.
 */
export default function CumulativeChart({ visits = [] }) {
  const [period, setPeriod] = useState('Weekly');
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  const chartColors = {
    grid: isDark ? '#2C332E' : '#E6E6E0',
    tick: isDark ? '#9BA19C' : '#78716C',
    tooltipBg: isDark ? '#1A1E1B' : '#FFFFFF',
    tooltipBorder: isDark ? '#2C332E' : '#E6E6E0',
    tooltipText: isDark ? '#F1F3F2' : '#171717',
    bar: '#7A907C',
    line: isDark ? '#8CA08E' : '#A0B5A2',
    dotFill: isDark ? '#1A1E1B' : '#FFFFFF',
  };

  const chartData = useMemo(() => {
    const now = new Date();

    if (period === 'Weekly') {
      const buckets = [];
      for (let i = 6; i >= 0; i--) {
        const d = new Date(now);
        d.setDate(now.getDate() - i);
        const key = d.toISOString().slice(0, 10);
        buckets.push({
          key,
          label: DAY_NAMES[d.getDay()],
          sakit: 0,
          sembuh: 0,
        });
      }
      visits.forEach((v) => {
        if (!v.check_in_time) return;
        const dayKey = new Date(v.check_in_time).toISOString().slice(0, 10);
        const bucket = buckets.find((b) => b.key === dayKey);
        if (bucket) {
          bucket.sakit += 1;
          if (v.status === 'sembuh') bucket.sembuh += 1;
        }
      });
      return buckets;
    }

    if (period === 'Monthly') {
      const buckets = [
        { label: 'Minggu 1', sakit: 0, sembuh: 0 },
        { label: 'Minggu 2', sakit: 0, sembuh: 0 },
        { label: 'Minggu 3', sakit: 0, sembuh: 0 },
        { label: 'Minggu 4', sakit: 0, sembuh: 0 },
      ];
      const month = now.getMonth();
      const year = now.getFullYear();
      visits.forEach((v) => {
        if (!v.check_in_time) return;
        const d = new Date(v.check_in_time);
        if (d.getMonth() === month && d.getFullYear() === year) {
          const weekIdx = Math.min(3, Math.floor((d.getDate() - 1) / 7));
          buckets[weekIdx].sakit += 1;
          if (v.status === 'sembuh') buckets[weekIdx].sembuh += 1;
        }
      });
      return buckets;
    }

    // Yearly
    const year = now.getFullYear();
    const buckets = MONTH_NAMES.map((label, idx) => ({
      monthIdx: idx,
      label,
      sakit: 0,
      sembuh: 0,
    }));
    visits.forEach((v) => {
      if (!v.check_in_time) return;
      const d = new Date(v.check_in_time);
      if (d.getFullYear() === year) {
        buckets[d.getMonth()].sakit += 1;
        if (v.status === 'sembuh') buckets[d.getMonth()].sembuh += 1;
      }
    });
    return buckets;
  }, [visits, period]);

  const totalCases = chartData.reduce((acc, item) => acc + item.sakit, 0);
  const totalRecovered = chartData.reduce((acc, item) => acc + item.sembuh, 0);
  const avgPerBucket =
    chartData.length > 0 ? (totalCases / chartData.length).toFixed(1).replace('.', ',') : '0';
  const recoveryRate =
    totalCases > 0 ? Math.round((totalRecovered / totalCases) * 100) : 0;

  return (
    <div className="rounded-2xl border border-border bg-surface p-5 shadow-xs">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-serif text-lg font-semibold text-neutral-900">
            Data Akumulatif Pasien
          </h2>
          <p className="text-xs text-neutral-500">Santri sakit vs. sembuh</p>
        </div>

        {/* Period Segmented Control */}
        <div className="inline-flex rounded-xl border border-border bg-canvas p-0.5">
          {CHART_PERIODS.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPeriod(p)}
              className={`rounded-lg px-3 py-1 text-xs font-medium transition-colors ${
                period === p
                  ? 'bg-surface text-neutral-900 shadow-xs'
                  : 'text-neutral-500 hover:text-neutral-800'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* 3 Mini KPI Tiles */}
      <div className="mt-4 grid grid-cols-3 gap-3">
        <div className="rounded-xl bg-canvas px-3.5 py-2.5">
          <p className="text-[11px] text-neutral-500">Total kasus</p>
          <p className="mt-0.5 font-serif text-xl font-semibold tabular-nums text-neutral-900">
            {totalCases}
          </p>
        </div>
        <div className="rounded-xl bg-canvas px-3.5 py-2.5">
          <p className="text-[11px] text-neutral-500">Rata-rata</p>
          <p className="mt-0.5 font-serif text-xl font-semibold tabular-nums text-neutral-900">
            {avgPerBucket}
            <span className="font-sans text-xs font-normal text-neutral-400">
              /{period === 'Weekly' ? 'hari' : period === 'Monthly' ? 'mgg' : 'bln'}
            </span>
          </p>
        </div>
        <div className="rounded-xl bg-canvas px-3.5 py-2.5">
          <p className="text-[11px] text-neutral-500">Tingkat sembuh</p>
          <p className="mt-0.5 font-serif text-xl font-semibold tabular-nums text-sage-700">
            {recoveryRate}%
          </p>
        </div>
      </div>

      {/* Recharts Bar + Line */}
      <div className="mt-5 h-56 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={chartData} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={chartColors.grid} />
            <XAxis
              dataKey="label"
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 11, fill: chartColors.tick }}
            />
            <YAxis
              allowDecimals={false}
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 11, fill: chartColors.tick }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: chartColors.tooltipBg,
                color: chartColors.tooltipText,
                borderRadius: '12px',
                border: `1px solid ${chartColors.tooltipBorder}`,
                fontSize: '12px',
                boxShadow: '0 4px 12px rgba(0,0,0,0.12)',
              }}
            />
            <Bar
              dataKey="sakit"
              name="Sakit"
              fill={chartColors.bar}
              radius={[6, 6, 0, 0]}
              barSize={26}
            />
            <Line
              type="monotone"
              dataKey="sembuh"
              name="Sembuh"
              stroke={chartColors.line}
              strokeWidth={2.5}
              dot={{ r: 3.5, fill: chartColors.dotFill, stroke: chartColors.bar, strokeWidth: 2 }}
              activeDot={{ r: 5 }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* Legend */}
      <div className="mt-3 flex items-center justify-center gap-5 text-xs text-neutral-600">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-sage-500" />
          Sakit
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-sage-400" />
          Sembuh
        </span>
      </div>
    </div>
  );
}
