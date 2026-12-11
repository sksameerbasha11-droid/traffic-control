import React from 'react';
import {
  Ambulance,
  CheckCircle2,
  Clock,
  Hospital,
  MapPin,
  Shield,
  User,
  X,
} from 'lucide-react';
import { useSertos } from '../../context/SertosContext';
import type { EmergencyAlert } from '../../types/sertos';

type EmergencyDetailsDrawerProps = {
  alert: EmergencyAlert | null;
  onClose: () => void;
};

export const EmergencyDetailsDrawer: React.FC<EmergencyDetailsDrawerProps> = ({
  alert,
  onClose,
}) => {
  const {
    ambulances,
    acknowledgeAlert,
    assignPoliceUnit,
    notifyNearbyUnits,
    resolveAlert,
  } = useSertos();

  if (!alert) return null;

  const linkedAmbulance = ambulances.find((a) => a.id === alert.ambulanceId);

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-[2px]">
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />
      <aside
        className="relative z-10 flex h-full w-full max-w-lg flex-col border-l border-[#1D3552] bg-[#061326] shadow-2xl"
        aria-label="Emergency Incident Details Drawer"
      >
        <div className="flex items-center justify-between border-b border-[#1D3552] px-5 py-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono-tabular text-sm font-bold text-[#F1F5F9]">
                {alert.incidentId}
              </span>
              <span
                className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase ${
                  alert.priority === 'Critical'
                    ? 'bg-[#EF4444]/20 text-[#FCA5A5] border border-[#EF4444]/40'
                    : 'bg-[#F59E0B]/20 text-[#FCD34D] border border-[#F59E0B]/40'
                }`}
              >
                {alert.priority}
              </span>
              <span className="rounded-md border border-[#F59E0B]/35 bg-[#F59E0B]/10 px-2 py-0.5 text-[10px] font-semibold text-[#FCD34D]">
                {alert.source === 'demo' ? 'DEMO' : 'LIVE'}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-[#94A3B8]">{alert.type}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close emergency details drawer"
            className="rounded-lg p-1.5 text-[#94A3B8] hover:bg-[#0D1D32] hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {/* Patient & Condition */}
          <div className="sertos-panel p-4 space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
              Patient &amp; Clinical Summary
            </h3>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-[#94A3B8] flex items-center gap-1">
                  <User className="h-3.5 w-3.5 text-[#24A8FF]" /> Patient
                </span>
                <p className="mt-0.5 font-semibold text-[#F1F5F9]">{alert.patient}</p>
              </div>
              <div>
                <span className="text-[#94A3B8] flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5 text-[#20E39A]" /> Received
                </span>
                <p className="mt-0.5 font-mono-tabular font-semibold text-[#F1F5F9]">
                  {alert.timeReceived}
                </p>
              </div>
            </div>
            <div className="pt-1 border-t border-[#1D3552]/70 text-xs">
              <span className="text-[#94A3B8]">Condition</span>
              <p className="mt-0.5 text-[#E2E8F0] leading-relaxed">{alert.condition}</p>
            </div>
          </div>

          {/* Ambulance & Route Info */}
          <div className="sertos-panel p-4 space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
              Ambulance &amp; Route Telemetry
            </h3>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-[#94A3B8] flex items-center gap-1">
                  <Ambulance className="h-3.5 w-3.5 text-[#20E39A]" /> Ambulance ID
                </span>
                <p className="mt-0.5 font-mono-tabular font-semibold text-[#F1F5F9]">
                  {alert.ambulanceId}
                </p>
              </div>
              <div>
                <span className="text-[#94A3B8]">Ambulance Status</span>
                <p className="mt-0.5 font-semibold text-[#24A8FF]">
                  {linkedAmbulance?.status ?? alert.status}
                </p>
              </div>
              <div>
                <span className="text-[#94A3B8] flex items-center gap-1">
                  <Hospital className="h-3.5 w-3.5 text-[#EF4444]" /> Destination Hospital
                </span>
                <p className="mt-0.5 font-semibold text-[#F1F5F9]">{alert.hospital}</p>
              </div>
              <div>
                <span className="text-[#94A3B8]">ETA / Distance</span>
                <p className="mt-0.5 font-mono-tabular font-semibold text-[#20E39A]">
                  {linkedAmbulance
                    ? `${linkedAmbulance.etaMinutes} min • ${linkedAmbulance.distanceRemainingKm} km`
                    : `${alert.etaMinutes} min • ${alert.distanceKm} km`}
                </p>
              </div>
            </div>
            <div className="pt-1 border-t border-[#1D3552]/70 text-xs">
              <span className="text-[#94A3B8] flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-[#F59E0B]" /> Corridor Location
              </span>
              <p className="mt-0.5 text-[#E2E8F0]">
                {alert.location} ({alert.zone})
              </p>
            </div>
          </div>

          {/* Police Response Status */}
          <div className="sertos-panel p-4 space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
                Police Response Status
              </h3>
              <span className="text-[11px] font-semibold text-[#24A8FF]">
                {alert.assignedUnit || 'Unassigned'}
              </span>
            </div>
            <p className="text-xs text-[#E2E8F0]">{alert.policeResponseStatus}</p>

            <div className="pt-2 flex flex-wrap gap-2">
              {alert.status === 'New' && (
                <button
                  type="button"
                  onClick={() => acknowledgeAlert(alert.id)}
                  className="rounded-lg bg-[#24A8FF]/15 border border-[#24A8FF]/40 px-3 py-1.5 text-xs font-semibold text-[#24A8FF] hover:bg-[#24A8FF]/25 cursor-pointer"
                >
                  Acknowledge Alert
                </button>
              )}
              <button
                type="button"
                onClick={() => assignPoliceUnit(alert.id, 'BTP-DELTA-04')}
                className="inline-flex items-center gap-1 rounded-lg bg-[#0D1D32] border border-[#1D3552] px-3 py-1.5 text-xs font-semibold text-[#F1F5F9] hover:border-[#24A8FF] cursor-pointer"
              >
                <Shield className="h-3.5 w-3.5 text-[#24A8FF]" />
                Assign BTP-DELTA-04
              </button>
              <button
                type="button"
                onClick={() => notifyNearbyUnits(alert.id)}
                className="rounded-lg bg-[#0D1D32] border border-[#1D3552] px-3 py-1.5 text-xs font-semibold text-[#F1F5F9] hover:border-[#F59E0B] cursor-pointer"
              >
                Notify Nearby Units
              </button>
              {alert.status !== 'Resolved' && (
                <button
                  type="button"
                  onClick={() => resolveAlert(alert.id)}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#00D084] px-3 py-1.5 text-xs font-bold text-[#020B18] hover:bg-[#20E39A] cursor-pointer"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Mark Resolved
                </button>
              )}
            </div>
          </div>

          {/* Timeline of Events */}
          <div className="sertos-panel p-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8] mb-3">
              Timeline of Events
            </h3>
            <div className="space-y-3 border-l border-[#1D3552] pl-4">
              {alert.timeline.map((event) => (
                <div key={event.id} className="relative">
                  <span className="absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full bg-[#20E39A] ring-4 ring-[#0A1729]" />
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[#F1F5F9]">{event.title}</span>
                    <span className="font-mono-tabular text-[11px] text-[#94A3B8]">
                      {event.time}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-[#CBD5E1]">{event.detail}</p>
                  <p className="mt-0.5 text-[10px] text-[#64748B]">By {event.actor}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
};
