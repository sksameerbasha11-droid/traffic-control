import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  RadioTower,
  Ambulance,
  Car,
  Clock,
  Check,
  AlertCircle,
  ChevronUp,
  ArrowDown,
} from 'lucide-react';
import { useSertos } from '../../context/SertosContext';

export const KpiRow: React.FC = () => {
  const navigate = useNavigate();
  const { activeSignalStats, activeEmergencyCount, avgTrafficSpeed, avgDelayMin } =
    useSertos();

  return (
    <section
      aria-label="Key Performance Indicators"
      className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3"
    >
      {/* Card 1: Active Signals */}
      <button
        type="button"
        onClick={() => navigate('/traffic-control')}
        className="sertos-panel sertos-panel-hover flex items-center justify-between px-4 py-3 text-left cursor-pointer"
      >
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#00D084]/35 bg-[#00D084]/12 text-[#20E39A]">
            <RadioTower className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-[#94A3B8]">Active Signals</p>
            <div className="flex items-baseline gap-2">
              <span className="font-mono-tabular text-[26px] font-bold leading-tight text-[#F1F5F9]">
                {activeSignalStats.online} / {activeSignalStats.total}
              </span>
            </div>
            <p className="text-[11px] text-[#94A3B8]">
              {activeSignalStats.offline} Signals Offline
            </p>
          </div>
        </div>
        <span
          title="Signal network active"
          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#00D084]/20 text-[#20E39A] border border-[#00D084]/40"
        >
          <Check className="h-3.5 w-3.5 stroke-[2.8]" />
        </span>
      </button>

      {/* Card 2: Active Emergencies */}
      <button
        type="button"
        onClick={() => navigate('/emergency-alerts')}
        className="sertos-panel sertos-panel-hover flex items-center justify-between px-4 py-3 text-left cursor-pointer"
      >
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#EF4444]/35 bg-[#EF4444]/15 text-[#EF4444]">
            <Ambulance className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-[#94A3B8]">Active Emergencies</p>
            <div className="font-mono-tabular text-[26px] font-bold leading-tight text-[#F1F5F9]">
              {activeEmergencyCount}
            </div>
            <p className="text-[11px] text-[#FCA5A5]">Priority dispatch active</p>
          </div>
        </div>
        <span
          title="Active emergencies requiring monitoring"
          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#EF4444] text-white critical-dot"
        >
          <AlertCircle className="h-3.5 w-3.5 stroke-[2.5]" />
        </span>
      </button>

      {/* Card 3: Avg Traffic Speed */}
      <button
        type="button"
        onClick={() => navigate('/reports')}
        className="sertos-panel sertos-panel-hover flex items-center justify-between px-4 py-3 text-left cursor-pointer"
      >
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#24A8FF]/35 bg-[#24A8FF]/12 text-[#24A8FF]">
            <Car className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-[#94A3B8]">Avg Traffic Speed</p>
            <div className="font-mono-tabular text-[26px] font-bold leading-tight text-[#F1F5F9]">
              {avgTrafficSpeed} km/h
            </div>
            <p className="text-[11px] text-[#20E39A]">+4.2% corridor flow</p>
          </div>
        </div>
        <span
          title="Speed trending upward"
          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#00D084]/15 text-[#20E39A] border border-[#00D084]/35"
        >
          <ChevronUp className="h-4 w-4 stroke-[2.6]" />
        </span>
      </button>

      {/* Card 4: Avg Delay */}
      <button
        type="button"
        onClick={() => navigate('/reports')}
        className="sertos-panel sertos-panel-hover flex items-center justify-between px-4 py-3 text-left cursor-pointer"
      >
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#64748B]/40 bg-[#1E293B]/60 text-[#CBD5E1]">
            <Clock className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-[#94A3B8]">Avg Delay</p>
            <div className="font-mono-tabular text-[26px] font-bold leading-tight text-[#F1F5F9]">
              {avgDelayMin} min
            </div>
            <p className="text-[11px] text-[#20E39A]">-18% junction wait</p>
          </div>
        </div>
        <span
          title="Delay reduced (improvement)"
          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#00D084]/15 text-[#20E39A] border border-[#00D084]/35"
        >
          <ArrowDown className="h-3.5 w-3.5 stroke-[2.6]" />
        </span>
      </button>
    </section>
  );
};
