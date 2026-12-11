import React, { useState } from 'react';
import { AlertTriangle, ShieldAlert } from 'lucide-react';
import { useSertos } from '../../context/SertosContext';
import { ConfirmDialog } from '../common/ConfirmDialog';
import type { SignalLight } from '../../types/sertos';

export const TrafficSignalControlCard: React.FC = () => {
  const { signals, toggleSignalEmergencyPriority, updateSignalLight } = useSertos();
  const mgRoadSignal = signals.find((s) => s.id === 'SIG-BLR-01') || signals[0];

  const [pendingAction, setPendingAction] = useState<
    | { type: 'priority'; enable: boolean }
    | { type: 'light'; light: SignalLight }
    | null
  >(null);

  if (!mgRoadSignal) return null;

  const isEmergencyActive = mgRoadSignal.mode === 'Priority Green — Emergency Route';
  const formattedCountdown = `00:${String(mgRoadSignal.countdownSeconds).padStart(2, '0')}`;

  const handleConfirmedAction = () => {
    if (!pendingAction) return;
    if (pendingAction.type === 'priority') {
      toggleSignalEmergencyPriority(mgRoadSignal.id, pendingAction.enable);
    } else {
      updateSignalLight(mgRoadSignal.id, pendingAction.light);
    }
    setPendingAction(null);
  };

  return (
    <>
      <section className="sertos-panel p-3.5" aria-label="Traffic Signal Control">
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#1D3552]">
          <h2 className="text-[15px] font-semibold text-[#F1F5F9]">Traffic Signal Control</h2>
          <div className="flex items-center gap-1.5">
            <span className="rounded bg-[#00D084] px-2 py-0.5 text-[10px] font-bold text-[#020B18]">
              {mgRoadSignal.status}
            </span>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between gap-3">
          {/* 3-lamp traffic light visual */}
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="flex flex-col items-center gap-1 rounded-lg border border-[#1D3552] bg-[#061326] px-1.5 py-2 shrink-0"
              aria-label={`Traffic light state: ${mgRoadSignal.currentLight}`}
            >
              <span
                className={`h-3 w-3 rounded-full transition-all ${
                  mgRoadSignal.currentLight === 'Red'
                    ? 'bg-[#EF4444] shadow-[0_0_8px_#EF4444]'
                    : 'bg-[#EF4444]/20'
                }`}
              />
              <span
                className={`h-3 w-3 rounded-full transition-all ${
                  mgRoadSignal.currentLight === 'Yellow'
                    ? 'bg-[#F59E0B] shadow-[0_0_8px_#F59E0B]'
                    : 'bg-[#F59E0B]/20'
                }`}
              />
              <span
                className={`h-3 w-3 rounded-full transition-all ${
                  mgRoadSignal.currentLight === 'Green'
                    ? 'bg-[#20E39A] shadow-[0_0_10px_#20E39A]'
                    : 'bg-[#20E39A]/20'
                }`}
              />
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <p className="text-xs font-bold text-[#F1F5F9] truncate">
                  Signal at {mgRoadSignal.name}
                </p>
                <span className="font-mono-tabular text-[10px] text-[#94A3B8]">
                  ({mgRoadSignal.id})
                </span>
              </div>
              <p className="mt-0.5 text-[11px] text-[#CBD5E1] truncate">
                {isEmergencyActive ? (
                  <span className="font-semibold text-[#20E39A]">
                    Priority Green — Emergency Route
                  </span>
                ) : (
                  <span>
                    Current Light:{' '}
                    <strong className="text-[#F1F5F9]">{mgRoadSignal.currentLight}</strong>
                  </span>
                )}
              </p>
            </div>
          </div>

          {/* Digital Countdown Box */}
          <div className="shrink-0 rounded-lg border border-[#1D3552] bg-[#061326] px-2.5 py-1.5 text-center">
            <span className="font-mono-tabular text-base font-bold text-[#F1F5F9]">
              {formattedCountdown}
            </span>
          </div>
        </div>

        {/* Simulation disclaimer */}
        <div className="mt-2.5 flex items-center gap-1.5 rounded-md border border-[#F59E0B]/30 bg-[#F59E0B]/10 px-2 py-1 text-[10px] text-[#FCD34D]">
          <AlertTriangle className="h-3 w-3 shrink-0" />
          <span>Simulation mode only — no physical signal hardware connected.</span>
        </div>

        {/* Safe Simulated Controls */}
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() =>
              setPendingAction({ type: 'priority', enable: !isEmergencyActive })
            }
            className={`flex-1 inline-flex items-center justify-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition-colors cursor-pointer ${
              isEmergencyActive
                ? 'border border-[#F59E0B]/45 bg-[#F59E0B]/15 text-[#FCD34D] hover:bg-[#F59E0B]/25'
                : 'bg-[#00D084] text-[#020B18] hover:bg-[#20E39A]'
            }`}
          >
            <ShieldAlert className="h-3.5 w-3.5" />
            {isEmergencyActive ? 'Disable Priority Sim' : 'Activate Priority Green'}
          </button>

          {(['Green', 'Yellow', 'Red'] as SignalLight[]).map((light) => (
            <button
              key={light}
              type="button"
              onClick={() => setPendingAction({ type: 'light', light })}
              disabled={mgRoadSignal.currentLight === light}
              title={`Simulate ${light} phase`}
              className="rounded-lg border border-[#1D3552] bg-[#0D1D32] px-2 py-1.5 text-[10px] font-semibold text-[#CBD5E1] hover:border-[#24A8FF] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              {light[0]}
            </button>
          ))}
        </div>
      </section>

      <ConfirmDialog
        open={Boolean(pendingAction)}
        title="Confirm Simulated Signal Action"
        description={
          pendingAction?.type === 'priority'
            ? pendingAction.enable
              ? `Activate "Priority Green — Emergency Route" simulation for ${mgRoadSignal.name} (${mgRoadSignal.id})?`
              : `Disable Priority Green simulation and return ${mgRoadSignal.name} (${mgRoadSignal.id}) to normal cycle?`
            : `Switch simulated signal state of ${mgRoadSignal.name} (${mgRoadSignal.id}) to ${pendingAction?.light}?`
        }
        warningNote="Safety Notice: SERTOS is currently operating in Demo Simulation Mode. No physical Bengaluru traffic signal hardware is modified by this action."
        confirmLabel="Confirm Simulation"
        variant="warning"
        onConfirm={handleConfirmedAction}
        onCancel={() => setPendingAction(null)}
      />
    </>
  );
};
