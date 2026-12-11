import React, { useMemo, useState } from 'react';
import {
  Ambulance,
  Crosshair,
  Eye,
  Hospital,
  RotateCcw,
  Search,
} from 'lucide-react';
import { useSertos } from '../context/SertosContext';
import { LiveTrafficMap } from '../components/map/LiveTrafficMap';
import { RouteStatusPanel } from '../components/dashboard/RouteStatusPanel';
import { EmergencyDetailsDrawer } from '../components/emergency/EmergencyDetailsDrawer';
import type { AmbulanceStatus, EmergencyAlert } from '../types/sertos';

export const AmbulanceTrackingPage: React.FC = () => {
  const {
    isDemoMode,
    ambulances,
    alerts,
    selectedAmbulanceId,
    setSelectedAmbulanceId,
    resetAmbulanceDemoLoop,
  } = useSertos();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | AmbulanceStatus>('All');
  const [focusedOnMapId, setFocusedOnMapId] = useState<string>(selectedAmbulanceId);
  const [drawerAlert, setDrawerAlert] = useState<EmergencyAlert | null>(null);

  const filteredAmbulances = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ambulances.filter((amb) => {
      if (statusFilter !== 'All' && amb.status !== statusFilter) return false;
      if (!q) return true;
      return (
        amb.id.toLowerCase().includes(q) ||
        amb.incidentId.toLowerCase().includes(q) ||
        amb.destinationHospital.toLowerCase().includes(q)
      );
    });
  }, [ambulances, search, statusFilter]);

  const selectedAmbulance =
    ambulances.find((a) => a.id === selectedAmbulanceId) || ambulances[0];
  const linkedAlert =
    alerts.find((a) => a.incidentId === selectedAmbulance?.incidentId) || null;

  const handleSelect = (id: string) => {
    setSelectedAmbulanceId(id);
    setFocusedOnMapId(id);
  };

  return (
    <div className="space-y-4 max-w-[1680px] mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl sm:text-2xl font-bold text-[#F1F5F9]">
              Ambulance Tracking &amp; Corridor Telemetry
            </h1>
            {isDemoMode && (
              <span className="rounded-md border border-[#F59E0B]/40 bg-[#F59E0B]/15 px-2 py-0.5 text-[11px] font-bold text-[#FCD34D]">
                DEMO MOVEMENT SIMULATION
              </span>
            )}
          </div>
          <p className="text-xs text-[#94A3B8] mt-0.5">
            Track emergency dispatch units, synchronized routes, and hospital arrival stages
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        {/* Left: Active Ambulance List */}
        <div className="xl:col-span-4 space-y-3">
          <div className="sertos-panel p-3 space-y-2.5">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#64748B]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search ambulance ID, incident, hospital..."
                aria-label="Search ambulances"
                className="w-full rounded-lg border border-[#1D3552] bg-[#061326] py-2 pl-9 pr-3 text-xs text-[#F1F5F9] placeholder-[#64748B] focus:border-[#24A8FF] focus:outline-none"
              />
            </div>

            <select
              aria-label="Filter ambulance status"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as 'All' | AmbulanceStatus)
              }
              className="w-full rounded-lg border border-[#1D3552] bg-[#061326] px-3 py-2 text-xs text-[#E2E8F0] cursor-pointer"
            >
              <option value="All">All Ambulance Statuses</option>
              <option value="Dispatched">Dispatched</option>
              <option value="En Route">En Route</option>
              <option value="Approaching Hospital">Approaching Hospital</option>
              <option value="Arrived">Arrived</option>
              <option value="Completed">Completed</option>
            </select>
          </div>

          <div className="space-y-2.5 max-h-[520px] overflow-y-auto pr-1">
            {filteredAmbulances.map((amb) => {
              const isSelected = amb.id === selectedAmbulance?.id;
              return (
                <button
                  key={amb.id}
                  type="button"
                  onClick={() => handleSelect(amb.id)}
                  className={`w-full text-left rounded-xl border p-3.5 transition-all cursor-pointer ${
                    isSelected
                      ? 'border-[#24A8FF] bg-[#0D1D32] shadow-[0_0_0_1px_rgba(36,168,255,0.25)]'
                      : 'border-[#1D3552] bg-[#0A1729] hover:border-[#2B4C73]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Ambulance className="h-4 w-4 text-[#20E39A]" />
                      <span className="font-mono-tabular text-sm font-bold text-[#F1F5F9]">
                        {amb.id}
                      </span>
                    </div>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        amb.status === 'Arrived' || amb.status === 'Completed'
                          ? 'bg-[#00D084]/15 text-[#20E39A]'
                          : 'bg-[#24A8FF]/15 text-[#24A8FF]'
                      }`}
                    >
                      {amb.status}
                    </span>
                  </div>

                  <p className="mt-1.5 text-xs text-[#CBD5E1] flex items-center gap-1.5">
                    <Hospital className="h-3.5 w-3.5 text-[#EF4444]" />
                    {amb.destinationHospital}
                  </p>

                  <div className="mt-2 flex items-center justify-between text-[11px] font-mono-tabular text-[#94A3B8]">
                    <span>{amb.incidentId}</span>
                    <span>
                      {amb.speedKmh} km/h • ETA {amb.etaMinutes}m
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Synchronized Map + Selected Ambulance Details & Timeline */}
        <div className="xl:col-span-8 space-y-3.5">
          <LiveTrafficMap
            heightClass="h-[370px]"
            focusedAmbulanceId={focusedOnMapId}
            onSelectAmbulance={(id) => handleSelect(id)}
          />

          {selectedAmbulance && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
              <div className="lg:col-span-7 sertos-panel p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1D3552] pb-2.5">
                  <div>
                    <h2 className="text-base font-bold text-[#F1F5F9]">
                      {selectedAmbulance.callSign}
                    </h2>
                    <p className="text-xs text-[#94A3B8]">
                      {selectedAmbulance.paramedicTeam} • Driver: {selectedAmbulance.driverName}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setFocusedOnMapId(selectedAmbulance.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#1D3552] bg-[#061326] px-2.5 py-1.5 text-xs font-semibold text-[#24A8FF] hover:border-[#24A8FF] cursor-pointer"
                    >
                      <Crosshair className="h-3.5 w-3.5" />
                      Focus Map
                    </button>
                    {linkedAlert && (
                      <button
                        type="button"
                        onClick={() => setDrawerAlert(linkedAlert)}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#00D084] px-2.5 py-1.5 text-xs font-bold text-[#020B18] hover:bg-[#20E39A] cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Emergency Details
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div>
                    <span className="text-[#94A3B8]">Incident ID</span>
                    <p className="font-mono-tabular font-semibold text-[#F1F5F9]">
                      {selectedAmbulance.incidentId}
                    </p>
                  </div>
                  <div>
                    <span className="text-[#94A3B8]">Speed</span>
                    <p className="font-mono-tabular font-semibold text-[#20E39A]">
                      {selectedAmbulance.speedKmh} km/h
                    </p>
                  </div>
                  <div>
                    <span className="text-[#94A3B8]">ETA</span>
                    <p className="font-mono-tabular font-semibold text-[#24A8FF]">
                      {selectedAmbulance.etaMinutes} min
                    </p>
                  </div>
                  <div>
                    <span className="text-[#94A3B8]">Remaining</span>
                    <p className="font-mono-tabular font-semibold text-[#F1F5F9]">
                      {selectedAmbulance.distanceRemainingKm} km
                    </p>
                  </div>
                </div>

                {isDemoMode && (
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[11px] text-[#FCD34D]">
                      Simulated telemetry updates every 3 seconds
                    </span>
                    <button
                      type="button"
                      onClick={() => resetAmbulanceDemoLoop(selectedAmbulance.id)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#24A8FF] hover:underline cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Restart Demo Route
                    </button>
                  </div>
                )}
              </div>

              <div className="lg:col-span-5">
                <RouteStatusPanel />
              </div>
            </div>
          )}
        </div>
      </div>

      <EmergencyDetailsDrawer
        alert={drawerAlert}
        onClose={() => setDrawerAlert(null)}
      />
    </div>
  );
};
