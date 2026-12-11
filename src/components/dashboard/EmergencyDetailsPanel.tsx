import React from 'react';
import { AlertCircle, ChevronRight, FileWarning } from 'lucide-react';
import { useSertos } from '../../context/SertosContext';
import type { EmergencyAlert } from '../../types/sertos';

type EmergencyDetailsPanelProps = {
  onViewDetails: (alert: EmergencyAlert) => void;
};

export const EmergencyDetailsPanel: React.FC<EmergencyDetailsPanelProps> = ({
  onViewDetails,
}) => {
  const { isDemoMode, alerts, ambulances, selectedIncidentId } = useSertos();

  const activeAlert =
    alerts.find((a) => a.incidentId === selectedIncidentId) || alerts[0];
  const linkedAmbulance = ambulances.find((a) => a.id === activeAlert?.ambulanceId);

  if (!activeAlert) return null;

  return (
    <section className="sertos-panel p-3.5" aria-label="Emergency Details">
      <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#1D3552]">
        <div className="flex items-center gap-2">
          <FileWarning className="h-4 w-4 text-[#CBD5E1]" />
          <h2 className="text-[15px] font-semibold text-[#F1F5F9]">Emergency Details</h2>
        </div>
        <span
          className={`rounded px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase ${
            isDemoMode || activeAlert.source === 'demo'
              ? 'bg-[#F59E0B]/20 text-[#FCD34D] border border-[#F59E0B]/40'
              : 'bg-[#EF4444] text-white'
          }`}
        >
          {isDemoMode || activeAlert.source === 'demo' ? 'DEMO' : 'LIVE'}
        </span>
      </div>

      <div className="mt-3 flex items-start gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EF4444] text-white shadow-md">
          <AlertCircle className="h-5 w-5" />
        </div>

        <dl className="flex-1 space-y-1 text-xs min-w-0">
          <div className="grid grid-cols-[88px_1fr] items-center gap-1">
            <dt className="text-[#94A3B8]">Incident ID</dt>
            <dd className="font-mono-tabular font-semibold text-[#F1F5F9] truncate">
              : {activeAlert.incidentId}
            </dd>
          </div>
          <div className="grid grid-cols-[88px_1fr] items-center gap-1">
            <dt className="text-[#94A3B8]">Type</dt>
            <dd className="font-semibold text-[#F1F5F9] truncate">: {activeAlert.type}</dd>
          </div>
          <div className="grid grid-cols-[88px_1fr] items-center gap-1">
            <dt className="text-[#94A3B8]">Patient</dt>
            <dd className="text-[#E2E8F0] truncate">: {activeAlert.patient}</dd>
          </div>
          <div className="grid grid-cols-[88px_1fr] items-center gap-1">
            <dt className="text-[#94A3B8]">Hospital</dt>
            <dd className="text-[#E2E8F0] truncate">: {activeAlert.hospital}</dd>
          </div>
          <div className="grid grid-cols-[88px_1fr] items-center gap-1">
            <dt className="text-[#94A3B8]">Ambulance</dt>
            <dd className="font-mono-tabular text-[#24A8FF] font-semibold truncate">
              : {activeAlert.ambulanceId} •{' '}
              {linkedAmbulance?.etaMinutes ?? activeAlert.etaMinutes} min (
              {linkedAmbulance?.distanceRemainingKm ?? activeAlert.distanceKm} km)
            </dd>
          </div>
          <div className="grid grid-cols-[88px_1fr] items-center gap-1">
            <dt className="text-[#94A3B8]">Priority</dt>
            <dd className="flex items-center gap-1.5">
              <span>:</span>
              <span
                className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                  activeAlert.priority === 'Critical'
                    ? 'bg-[#EF4444] text-white'
                    : activeAlert.priority === 'High'
                    ? 'bg-[#F59E0B] text-[#020B18]'
                    : 'bg-[#24A8FF]/25 text-[#24A8FF]'
                }`}
              >
                {activeAlert.priority}
              </span>
            </dd>
          </div>
        </dl>
      </div>

      <button
        type="button"
        onClick={() => onViewDetails(activeAlert)}
        className="mt-3 w-full inline-flex items-center justify-center gap-1 rounded-lg border border-[#1D3552] bg-[#0D1D32] py-1.5 px-3 text-xs font-semibold text-[#24A8FF] hover:border-[#24A8FF] hover:bg-[#132946] transition-colors cursor-pointer"
      >
        View Details
        <ChevronRight className="h-3.5 w-3.5" />
      </button>
    </section>
  );
};
