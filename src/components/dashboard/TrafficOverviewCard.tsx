import React, { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Activity, TrendingUp } from 'lucide-react';
import { useSertos } from '../../context/SertosContext';

type MetricMode = 'speedKmh' | 'densityIndex' | 'delayMin';

const METRIC_META: Record<
  MetricMode,
  { label: string; unit: string; color: string }
> = {
  speedKmh: { label: 'Speed', unit: 'km/h', color: '#20E39A' },
  densityIndex: { label: 'Traffic Density', unit: '%', color: '#24A8FF' },
  delayMin: { label: 'Delay', unit: 'min', color: '#F59E0B' },
};

export const TrafficOverviewCard: React.FC = () => {
  const { trafficSeries } = useSertos();
  const [metric, setMetric] = useState<MetricMode>('speedKmh');

  const meta = METRIC_META[metric];

  const stats = useMemo(() => {
    const values = trafficSeries.map((p) => p[metric]);
    const current = values[values.length - 1] ?? 0;
    const peak = Math.max(...values);
    const lowest = Math.min(...values);
    const first = values[0] ?? current;
    const trendPct = first ? (((current - first) / first) * 100).toFixed(1) : '0.0';
    return { current, peak, lowest, trendPct };
  }, [trafficSeries, metric]);

  return (
    <section
      className="sertos-panel p-3.5 flex flex-col justify-between"
      aria-label="Traffic Overview Analytics"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2">
        <div className="flex items-center gap-2">
          <Activity className="h-4 w-4 text-[#20E39A]" />
          <h2 className="text-[15px] font-semibold text-[#F1F5F9]">Traffic Overview</h2>
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-[#1D3552] bg-[#061326] p-0.5">
          {(Object.keys(METRIC_META) as MetricMode[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setMetric(key)}
              className={`rounded-md px-2 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                metric === key
                  ? 'bg-[#0D1D32] text-[#20E39A] border border-[#00D084]/40'
                  : 'text-[#94A3B8] hover:text-white'
              }`}
            >
              {METRIC_META[key].label}
            </button>
          ))}
        </div>
      </div>

      {/* Stats Strip */}
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <div className="flex items-center gap-3">
          <span className="text-[#94A3B8]">
            Current:{' '}
            <strong className="font-mono-tabular text-[#F1F5F9]">
              {stats.current} {meta.unit}
            </strong>
          </span>
          <span className="text-[#94A3B8]">
            Peak:{' '}
            <strong className="font-mono-tabular text-[#20E39A]">
              {stats.peak} {meta.unit}
            </strong>
          </span>
          <span className="text-[#94A3B8]">
            Lowest:{' '}
            <strong className="font-mono-tabular text-[#F59E0B]">
              {stats.lowest} {meta.unit}
            </strong>
          </span>
        </div>

        <span className="inline-flex items-center gap-1 font-mono-tabular font-semibold text-[#20E39A]">
          <TrendingUp className="h-3 w-3" />
          {Number(stats.trendPct) >= 0 ? `+${stats.trendPct}%` : `${stats.trendPct}%`}
        </span>
      </div>

      {/* Recharts Line/Area Graph */}
      <div className="h-[145px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={trafficSeries} margin={{ top: 8, right: 10, left: -22, bottom: 0 }}>
            <defs>
              <linearGradient id="sertosChartFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={meta.color} stopOpacity={0.35} />
                <stop offset="100%" stopColor={meta.color} stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="#1D3552" strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="time"
              tick={{ fill: '#94A3B8', fontSize: 11 }}
              axisLine={{ stroke: '#1D3552' }}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: '#94A3B8', fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#0A1729',
                borderColor: '#1D3552',
                borderRadius: '10px',
                fontSize: '12px',
                color: '#F1F5F9',
              }}
              formatter={(value) => [`${value} ${meta.unit}`, meta.label]}
            />
            <Area
              type="monotone"
              dataKey={metric}
              stroke={meta.color}
              strokeWidth={2.6}
              fill="url(#sertosChartFill)"
              activeDot={{ r: 5, fill: meta.color, stroke: '#020B18', strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
};
