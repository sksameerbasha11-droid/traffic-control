import React, { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Ambulance,
  Calendar,
  Clock,
  Download,
  FileText,
  RadioTower,
  Siren,
} from 'lucide-react';
import { useSertos } from '../context/SertosContext';

type DateRangePreset = 'today' | '7d' | '30d' | 'custom';

const PIE_COLORS = ['#EF4444', '#F59E0B', '#24A8FF', '#20E39A', '#A855F7'];

export const ReportsPage: React.FC = () => {
  const { isDemoMode, alerts, policeActions, pushToast } = useSertos();

  const [rangePreset, setRangePreset] = useState<DateRangePreset>('today');
  const [customStart, setCustomStart] = useState('2026-12-01');
  const [customEnd, setCustomEnd] = useState('2026-12-11');

  const multiplier =
    rangePreset === 'today'
      ? 1
      : rangePreset === '7d'
      ? 6.4
      : rangePreset === '30d'
      ? 24.5
      : 4.2;

  const kpiStats = useMemo(() => {
    const baseEmergencies = alerts.length;
    const baseCleared = policeActions.filter((a) =>
      a.title.toLowerCase().includes('clear')
    ).length;
    return {
      emergencies: Math.round(baseEmergencies * multiplier),
      avgResponse: rangePreset === 'today' ? '4.2 min' : rangePreset === '7d' ? '4.6 min' : '4.9 min',
      routesCleared: Math.round(Math.max(4, baseCleared + 3) * multiplier),
      signalOptimizations: Math.round(14 * multiplier),
    };
  }, [alerts.length, policeActions, multiplier, rangePreset]);

  const emergenciesByHour = useMemo(
    () => [
      { hour: '08:00', count: Math.round(3 * multiplier) },
      { hour: '10:00', count: Math.round(5 * multiplier) },
      { hour: '12:00', count: Math.round(4 * multiplier) },
      { hour: '14:00', count: Math.round(7 * multiplier) },
      { hour: '16:00', count: Math.round(6 * multiplier) },
      { hour: '18:00', count: Math.round(9 * multiplier) },
      { hour: '20:00', count: Math.round(5 * multiplier) },
    ],
    [multiplier]
  );

  const speedTrend = useMemo(
    () => [
      { slot: '08:00', speed: rangePreset === 'today' ? 28 : 26 },
      { slot: '10:00', speed: rangePreset === 'today' ? 24 : 25 },
      { slot: '12:00', speed: rangePreset === 'today' ? 31 : 29 },
      { slot: '14:00', speed: rangePreset === 'today' ? 32 : 34 },
      { slot: '16:00', speed: rangePreset === 'today' ? 29 : 30 },
      { slot: '18:00', speed: rangePreset === 'today' ? 22 : 23 },
      { slot: '20:00', speed: rangePreset === 'today' ? 35 : 36 },
    ],
    [rangePreset]
  );

  const densityByZone = useMemo(
    () => [
      { zone: 'Central CBD', density: rangePreset === '7d' ? 68 : 64 },
      { zone: 'East Div', density: rangePreset === '7d' ? 76 : 79 },
      { zone: 'South CBD', density: 58 },
      { zone: 'West CBD', density: 52 },
      { zone: 'Whitefield', density: 83 },
    ],
    [rangePreset]
  );

  const responseTimeSeries = useMemo(
    () => [
      { label: 'W1', minutes: 5.2 },
      { label: 'W2', minutes: 4.9 },
      { label: 'W3', minutes: 4.5 },
      { label: 'W4', minutes: 4.2 },
    ],
    []
  );

  const emergencyTypes = useMemo(
    () => [
      { name: 'Cardiac', value: Math.round(32 * multiplier) },
      { name: 'Road Trauma', value: Math.round(28 * multiplier) },
      { name: 'Neuro / Stroke', value: Math.round(18 * multiplier) },
      { name: 'Respiratory', value: Math.round(14 * multiplier) },
      { name: 'Maternal', value: Math.round(8 * multiplier) },
    ],
    [multiplier]
  );

  const policeUnitPerformance = useMemo(
    () => [
      { unit: 'DELTA-04', cleared: Math.round(8 * multiplier) },
      { unit: 'DELTA-09', cleared: Math.round(6 * multiplier) },
      { unit: 'EAST-11', cleared: Math.round(7 * multiplier) },
      { unit: 'SOUTH-07', cleared: Math.round(5 * multiplier) },
      { unit: 'WEST-03', cleared: Math.round(4 * multiplier) },
    ],
    [multiplier]
  );

  const handleDownloadCsv = () => {
    const header = [
      'Incident ID',
      'Type',
      'Location',
      'Zone',
      'Ambulance',
      'Hospital',
      'Priority',
      'Status',
      'Time Received',
    ];
    const rows = alerts.map((a) => [
      a.incidentId,
      a.type,
      a.location,
      a.zone,
      a.ambulanceId,
      a.hospital,
      a.priority,
      a.status,
      a.timeReceived,
    ]);
    const csv = [header, ...rows]
      .map((row) =>
        row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')
      )
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `sertos-btp-report-${rangePreset}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    pushToast({
      title: 'CSV report downloaded',
      description: `Exported ${alerts.length} incident records (${rangePreset}).`,
      variant: 'success',
    });
  };

  const handleExportReport = () => {
    const reportPayload = {
      generatedAt: new Date().toISOString(),
      mode: isDemoMode ? 'DEMO_ANALYTICS' : 'LIVE',
      dateRange:
        rangePreset === 'custom'
          ? { start: customStart, end: customEnd }
          : rangePreset,
      kpis: kpiStats,
      emergenciesByHour,
      densityByZone,
    };

    const blob = new Blob([JSON.stringify(reportPayload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `sertos-analytics-summary-${rangePreset}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    pushToast({
      title: 'Analytics summary report exported',
      variant: 'success',
    });
  };

  return (
    <div className="space-y-4 max-w-[1680px] mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl sm:text-2xl font-bold text-[#F1F5F9]">
              Reports &amp; Traffic Analytics
            </h1>
            {isDemoMode && (
              <span className="rounded-md border border-[#F59E0B]/40 bg-[#F59E0B]/15 px-2 py-0.5 text-[11px] font-bold text-[#FCD34D]">
                DEMO ANALYTICS
              </span>
            )}
          </div>
          <p className="text-xs text-[#94A3B8] mt-0.5">
            Corridor response times, emergency frequency, and Bengaluru traffic efficiency metrics
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleDownloadCsv}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#1D3552] bg-[#0A1729] px-3.5 py-2 text-xs font-semibold text-[#F1F5F9] hover:border-[#24A8FF] cursor-pointer"
          >
            <Download className="h-3.5 w-3.5 text-[#24A8FF]" />
            Download CSV
          </button>
          <button
            type="button"
            onClick={handleExportReport}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#00D084] hover:bg-[#20E39A] px-3.5 py-2 text-xs font-bold text-[#020B18] cursor-pointer"
          >
            <FileText className="h-3.5 w-3.5" />
            Export Report
          </button>
        </div>
      </div>

      {/* Date Range Filters */}
      <div className="sertos-panel p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <Calendar className="h-4 w-4 text-[#24A8FF] mr-1" />
          {(
            [
              ['today', 'Today'],
              ['7d', 'Last 7 Days'],
              ['30d', 'Last 30 Days'],
              ['custom', 'Custom Date Range'],
            ] as [DateRangePreset, string][]
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setRangePreset(key)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                rangePreset === key
                  ? 'bg-[#00D084]/15 text-[#20E39A] border border-[#00D084]/40'
                  : 'bg-[#061326] text-[#94A3B8] border border-[#1D3552] hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {rangePreset === 'custom' && (
          <div className="flex items-center gap-2 text-xs">
            <input
              type="date"
              aria-label="Custom start date"
              value={customStart}
              onChange={(e) => setCustomStart(e.target.value)}
              className="rounded-lg border border-[#1D3552] bg-[#061326] px-2.5 py-1.5 text-xs text-[#F1F5F9]"
            />
            <span className="text-[#94A3B8]">to</span>
            <input
              type="date"
              aria-label="Custom end date"
              value={customEnd}
              onChange={(e) => setCustomEnd(e.target.value)}
              className="rounded-lg border border-[#1D3552] bg-[#061326] px-2.5 py-1.5 text-xs text-[#F1F5F9]"
            />
          </div>
        )}
      </div>

      {/* 4 Reports KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
        <div className="sertos-panel p-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-[#94A3B8]">Emergencies ({rangePreset})</p>
            <p className="mt-1 font-mono-tabular text-2xl font-bold text-[#F1F5F9]">
              {kpiStats.emergencies}
            </p>
          </div>
          <Ambulance className="h-7 w-7 text-[#EF4444]" />
        </div>
        <div className="sertos-panel p-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-[#94A3B8]">Avg Ambulance Response</p>
            <p className="mt-1 font-mono-tabular text-2xl font-bold text-[#20E39A]">
              {kpiStats.avgResponse}
            </p>
          </div>
          <Clock className="h-7 w-7 text-[#20E39A]" />
        </div>
        <div className="sertos-panel p-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-[#94A3B8]">Routes Cleared</p>
            <p className="mt-1 font-mono-tabular text-2xl font-bold text-[#24A8FF]">
              {kpiStats.routesCleared}
            </p>
          </div>
          <Siren className="h-7 w-7 text-[#24A8FF]" />
        </div>
        <div className="sertos-panel p-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-[#94A3B8]">Signal Optimizations</p>
            <p className="mt-1 font-mono-tabular text-2xl font-bold text-[#FCD34D]">
              {kpiStats.signalOptimizations}
            </p>
          </div>
          <RadioTower className="h-7 w-7 text-[#F59E0B]" />
        </div>
      </div>

      {/* 6 Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* 1. Emergencies by hour */}
        <section className="sertos-panel p-4">
          <h2 className="text-sm font-semibold text-[#F1F5F9] mb-3">
            Emergencies by Hour
          </h2>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={emergenciesByHour}>
                <CartesianGrid stroke="#1D3552" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="hour" tick={{ fill: '#94A3B8', fontSize: 11 }} />
                <YAxis tick={{ fill: '#94A3B8', fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0A1729',
                    borderColor: '#1D3552',
                    borderRadius: '8px',
                  }}
                />
                <Bar dataKey="count" fill="#EF4444" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* 2. Traffic speed trend */}
        <section className="sertos-panel p-4">
          <h2 className="text-sm font-semibold text-[#F1F5F9] mb-3">
            Traffic Speed Trend (km/h)
          </h2>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={speedTrend}>
                <CartesianGrid stroke="#1D3552" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="slot" tick={{ fill: '#94A3B8', fontSize: 11 }} />
                <YAxis tick={{ fill: '#94A3B8', fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0A1729',
                    borderColor: '#1D3552',
                    borderRadius: '8px',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="speed"
                  stroke="#20E39A"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: '#20E39A' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* 3. Traffic density by zone */}
        <section className="sertos-panel p-4">
          <h2 className="text-sm font-semibold text-[#F1F5F9] mb-3">
            Traffic Density by Zone (%)
          </h2>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={densityByZone}>
                <CartesianGrid stroke="#1D3552" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="zone" tick={{ fill: '#94A3B8', fontSize: 11 }} />
                <YAxis tick={{ fill: '#94A3B8', fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0A1729',
                    borderColor: '#1D3552',
                    borderRadius: '8px',
                  }}
                />
                <Bar dataKey="density" fill="#F59E0B" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* 4. Ambulance response time */}
        <section className="sertos-panel p-4">
          <h2 className="text-sm font-semibold text-[#F1F5F9] mb-3">
            Ambulance Response Time Improvement (min)
          </h2>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={responseTimeSeries}>
                <CartesianGrid stroke="#1D3552" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="label" tick={{ fill: '#94A3B8', fontSize: 11 }} />
                <YAxis tick={{ fill: '#94A3B8', fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0A1729',
                    borderColor: '#1D3552',
                    borderRadius: '8px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="minutes"
                  stroke="#24A8FF"
                  fill="#24A8FF"
                  fillOpacity={0.22}
                  strokeWidth={2.5}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* 5. Emergency type distribution */}
        <section className="sertos-panel p-4">
          <h2 className="text-sm font-semibold text-[#F1F5F9] mb-3">
            Emergency Type Distribution
          </h2>
          <div className="h-56 flex items-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={emergencyTypes}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={48}
                  outerRadius={80}
                  paddingAngle={3}
                >
                  {emergencyTypes.map((entry, idx) => (
                    <Cell
                      key={entry.name}
                      fill={PIE_COLORS[idx % PIE_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0A1729',
                    borderColor: '#1D3552',
                    borderRadius: '8px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* 6. Police unit response */}
        <section className="sertos-panel p-4">
          <h2 className="text-sm font-semibold text-[#F1F5F9] mb-3">
            Police Unit Corridor Clearances
          </h2>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={policeUnitPerformance}>
                <CartesianGrid stroke="#1D3552" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="unit" tick={{ fill: '#94A3B8', fontSize: 11 }} />
                <YAxis tick={{ fill: '#94A3B8', fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0A1729',
                    borderColor: '#1D3552',
                    borderRadius: '8px',
                  }}
                />
                <Bar dataKey="cleared" fill="#00D084" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>
    </div>
  );
};
