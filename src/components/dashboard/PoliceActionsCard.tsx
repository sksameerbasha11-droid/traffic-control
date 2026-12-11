import React, { useEffect, useState } from 'react';
import { CheckCircle2, Loader2, Shield, Siren, X } from 'lucide-react';
import { useSertos } from '../../context/SertosContext';
import type { PoliceActionItem } from '../../types/sertos';

export const PoliceActionsCard: React.FC = () => {
  const {
    policeActions,
    selectedIncidentId,
    alerts,
    executeClearEmergencyRoute,
  } = useSertos();

  const [selectedAction, setSelectedAction] = useState<PoliceActionItem | null>(null);
  const [clearModalOpen, setClearModalOpen] = useState(false);
  const [clearStage, setClearStage] = useState<'confirm' | 'running' | 'done'>('confirm');
  const [progressPct, setProgressPct] = useState(0);

  const activeAlert =
    alerts.find((a) => a.incidentId === selectedIncidentId) || alerts[0];

  useEffect(() => {
    if (!clearModalOpen || clearStage !== 'running') return;
    const t0 = window.setTimeout(() => setProgressPct(15), 20);
    const t1 = window.setTimeout(() => setProgressPct(55), 450);
    const t2 = window.setTimeout(() => setProgressPct(88), 900);
    const t3 = window.setTimeout(() => {
      setProgressPct(100);
      setClearStage('done');
      if (activeAlert) {
        executeClearEmergencyRoute(activeAlert.incidentId);
      }
    }, 1350);

    return () => {
      window.clearTimeout(t0);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [clearModalOpen, clearStage, activeAlert, executeClearEmergencyRoute]);

  const openClearModal = () => {
    setClearStage('confirm');
    setProgressPct(0);
    setClearModalOpen(true);
  };

  return (
    <>
      <section className="sertos-panel p-3.5" aria-label="Police Actions">
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#1D3552]">
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-[#24A8FF]" />
            <h2 className="text-[15px] font-semibold text-[#F1F5F9]">Police Actions</h2>
          </div>
          <span className="text-[10px] font-medium text-[#94A3B8]">
            {policeActions.length} logged
          </span>
        </div>

        <ul className="mt-2.5 space-y-1.5 max-h-[155px] overflow-y-auto pr-1">
          {policeActions.slice(0, 5).map((item) => (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => setSelectedAction(item)}
                className="w-full flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-left hover:bg-[#0D1D32] transition-colors cursor-pointer"
              >
                {item.status === 'completed' ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#00D084]" />
                ) : (
                  <Loader2 className="h-4 w-4 shrink-0 animate-spin text-[#24A8FF]" />
                )}
                <span className="flex-1 truncate text-xs font-medium text-[#E2E8F0]">
                  {item.title}
                </span>
                <span className="font-mono-tabular text-[10px] text-[#64748B] shrink-0">
                  {item.timestamp.replace(' IST', '')}
                </span>
              </button>
            </li>
          ))}
        </ul>

        <button
          type="button"
          onClick={openClearModal}
          className="mt-3 w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#00D084] hover:bg-[#20E39A] py-2 px-3 text-xs font-bold text-[#020B18] transition-colors cursor-pointer"
        >
          <Siren className="h-4 w-4" />
          Clear Emergency Route
        </button>
      </section>

      {/* Action Detail Modal */}
      {selectedAction && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="sertos-panel w-full max-w-md p-5">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                {selectedAction.status === 'completed' ? (
                  <CheckCircle2 className="h-5 w-5 text-[#20E39A]" />
                ) : (
                  <Loader2 className="h-5 w-5 animate-spin text-[#24A8FF]" />
                )}
                <h3 className="text-sm font-bold text-[#F1F5F9]">
                  {selectedAction.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedAction(null)}
                aria-label="Close action details"
                className="rounded p-1 text-[#94A3B8] hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-2.5 text-xs text-[#CBD5E1] leading-relaxed">
              {selectedAction.description}
            </p>
            <div className="mt-3 rounded-lg bg-[#061326] border border-[#1D3552] p-3 space-y-1.5 text-[11px]">
              <div className="flex justify-between">
                <span className="text-[#94A3B8]">Timestamp</span>
                <span className="font-mono-tabular text-[#F1F5F9]">
                  {selectedAction.timestamp}
                </span>
              </div>
              {selectedAction.incidentId && (
                <div className="flex justify-between">
                  <span className="text-[#94A3B8]">Incident</span>
                  <span className="font-mono-tabular text-[#24A8FF]">
                    {selectedAction.incidentId}
                  </span>
                </div>
              )}
              {selectedAction.affectedSignals && (
                <div>
                  <span className="text-[#94A3B8]">Affected Signals:</span>
                  <p className="text-[#20E39A] mt-0.5">
                    {selectedAction.affectedSignals.join(', ')}
                  </p>
                </div>
              )}
              {selectedAction.notifiedUnits && (
                <div>
                  <span className="text-[#94A3B8]">Police Units Notified:</span>
                  <p className="text-[#F1F5F9] mt-0.5">
                    {selectedAction.notifiedUnits.join(', ')}
                  </p>
                </div>
              )}
            </div>
            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedAction(null)}
                className="rounded-lg bg-[#0D1D32] border border-[#1D3552] px-4 py-1.5 text-xs font-semibold text-white hover:border-[#24A8FF] cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Clear Emergency Route Multi-Step Modal */}
      {clearModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="sertos-panel w-full max-w-lg p-5">
            <div className="flex items-start justify-between gap-2 border-b border-[#1D3552] pb-3">
              <div>
                <h3 className="text-base font-bold text-[#F1F5F9]">
                  Clear Emergency Route — Demo Simulation
                </h3>
                <p className="text-xs text-[#94A3B8] mt-0.5">
                  Corridor for {activeAlert?.ambulanceId} → {activeAlert?.hospital}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setClearModalOpen(false)}
                aria-label="Close route clearance modal"
                className="rounded p-1 text-[#94A3B8] hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-xs">
              <div className="rounded-lg border border-[#1D3552] bg-[#061326] p-3 space-y-2">
                <p className="font-semibold text-[#24A8FF]">Simulated Route Analysis</p>
                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <div>
                    <span className="text-[#94A3B8]">Affected Signals</span>
                    <p className="text-[#F1F5F9] font-medium mt-0.5">
                      MG Road (SIG-BLR-01), Trinity Circle (SIG-BLR-03)
                    </p>
                  </div>
                  <div>
                    <span className="text-[#94A3B8]">Police Units Notified</span>
                    <p className="text-[#F1F5F9] font-medium mt-0.5">
                      BTP-DELTA-04, BTP-DELTA-09
                    </p>
                  </div>
                </div>
              </div>

              {clearStage !== 'confirm' && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-[#CBD5E1]">
                      {clearStage === 'running'
                        ? 'Synchronizing simulated green wave & notifying patrol units...'
                        : 'Route clearance simulation completed!'}
                    </span>
                    <span className="font-mono-tabular font-semibold text-[#20E39A]">
                      {progressPct}%
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#061326] border border-[#1D3552]">
                    <div
                      className="h-full bg-[#00D084] transition-all duration-300"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                </div>
              )}

              <div className="rounded-lg border border-[#F59E0B]/35 bg-[#F59E0B]/10 px-3 py-2 text-[11px] text-[#FCD34D]">
                Simulation Only: Updates dashboard signal overrides, police action history, and
                notifications without controlling physical traffic hardware.
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              {clearStage === 'confirm' && (
                <>
                  <button
                    type="button"
                    onClick={() => setClearModalOpen(false)}
                    className="rounded-lg border border-[#1D3552] bg-[#0D1D32] px-4 py-2 text-xs font-semibold text-[#CBD5E1] hover:text-white cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => setClearStage('running')}
                    className="rounded-lg bg-[#00D084] hover:bg-[#20E39A] px-4 py-2 text-xs font-bold text-[#020B18] cursor-pointer"
                  >
                    Execute Route Clearance
                  </button>
                </>
              )}
              {clearStage === 'done' && (
                <button
                  type="button"
                  onClick={() => setClearModalOpen(false)}
                  className="rounded-lg bg-[#24A8FF] hover:bg-[#52BAFF] px-4 py-2 text-xs font-bold text-[#020B18] cursor-pointer"
                >
                  Done
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
