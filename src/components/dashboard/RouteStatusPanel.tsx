import React from 'react';
import { Ambulance, Check } from 'lucide-react';
import { useSertos } from '../../context/SertosContext';
import type { RouteStageKey } from '../../types/sertos';

const STAGES: RouteStageKey[] = [
  'Dispatched',
  'On Route',
  'Arriving Soon',
  'Hospital Arrived',
];

export const RouteStatusPanel: React.FC = () => {
  const { ambulances, selectedAmbulanceId } = useSertos();
  const activeAmbulance =
    ambulances.find((a) => a.id === selectedAmbulanceId) || ambulances[0];

  if (!activeAmbulance) return null;

  const currentStageIndex =
    activeAmbulance.status === 'Arrived' || activeAmbulance.status === 'Completed'
      ? 3
      : activeAmbulance.status === 'Approaching Hospital'
      ? 2
      : activeAmbulance.status === 'En Route'
      ? 1
      : 0;

  return (
    <section className="sertos-panel p-3.5" aria-label="Route Status">
      <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#1D3552]">
        <h2 className="text-[15px] font-semibold text-[#F1F5F9]">Route Status</h2>
        <span className="font-mono-tabular text-[11px] font-semibold text-[#24A8FF]">
          {activeAmbulance.id}
        </span>
      </div>

      <div className="mt-3.5 relative">
        {/* Horizontal connecting rail */}
        <div className="absolute top-3 left-5 right-5 h-0.5 bg-[#1D3552]" aria-hidden="true" />
        <div
          className="absolute top-3 left-5 h-0.5 bg-[#00D084] transition-all duration-500"
          style={{
            width: `${(currentStageIndex / (STAGES.length - 1)) * 84}%`,
          }}
          aria-hidden="true"
        />

        <div className="relative grid grid-cols-4 gap-1 text-center">
          {STAGES.map((stage, idx) => {
            const isCompleted = idx < currentStageIndex || (idx === 3 && currentStageIndex === 3);
            const isCurrent = idx === currentStageIndex && currentStageIndex < 3;
            const ts = activeAmbulance.stageTimestamps[stage];

            return (
              <div key={stage} className="flex flex-col items-center">
                {isCurrent ? (
                  <div
                    className="relative z-10 flex h-6 w-6 items-center justify-center rounded-full bg-[#0A1729] border-2 border-[#20E39A] text-[#20E39A] live-dot"
                    title={`Current stage: ${stage}`}
                  >
                    <Ambulance className="h-3.5 w-3.5" />
                  </div>
                ) : isCompleted ? (
                  <div className="relative z-10 flex h-6 w-6 items-center justify-center rounded-full bg-[#00D084] text-[#020B18] shadow">
                    <Check className="h-3.5 w-3.5 stroke-[3]" />
                  </div>
                ) : (
                  <div className="relative z-10 flex h-6 w-6 items-center justify-center rounded-full bg-[#0D1D32] border border-[#334155] text-[#64748B]">
                    <span className="h-2 w-2 rounded-full bg-[#475569]" />
                  </div>
                )}

                <span
                  className={`mt-1.5 text-[10px] font-semibold leading-tight ${
                    isCurrent
                      ? 'text-[#20E39A]'
                      : isCompleted
                      ? 'text-[#E2E8F0]'
                      : 'text-[#64748B]'
                  }`}
                >
                  {stage}
                </span>
                <span className="mt-0.5 font-mono-tabular text-[10px] text-[#94A3B8]">
                  {ts ?? '--:--'}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
