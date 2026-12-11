import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Eye,
  MapPin,
  RadioTower,
  Search,
  ShieldAlert,
  X,
} from 'lucide-react';
import { useSertos } from '../context/SertosContext';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import type {
  SignalHealth,
  SignalLight,
  TrafficDensity,
  TrafficSignal,
} from '../types/sertos';

export const TrafficControlPage: React.FC = () => {
  const { signals, toggleSignalEmergencyPriority, updateSignalLight } = useSertos();

  const [search, setSearch] = useState('');
  const [zoneFilter, setZoneFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState<'All' | SignalHealth>('All');
  const [densityFilter, setDensityFilter] = useState<'All' | TrafficDensity>('All');
  const [selectedSignalId, setSelectedSignalId] = useState<string | null>(null);
  const [confirmState, setConfirmState] = useState<{
    signal: TrafficSignal;
    type: 'priority' | 'light';
    enable?: boolean;
    light?: SignalLight;
  } | null>(null);

  const zones = useMemo(
    () => ['All', ...Array.from(new Set(signals.map((s) => s.zone)))],
    [signals]
  );

  const filteredSignals = useMemo(() => {
    const q = search.trim().toLowerCase();
    return signals.filter((s) => {
      if (zoneFilter !== 'All' && s.zone !== zoneFilter) return false;
      if (statusFilter !== 'All' && s.status !== statusFilter) return false;
      if (densityFilter !== 'All' && s.trafficDensity !== densityFilter) return false;
      if (!q) return true;
      return (
        s.id.toLowerCase().includes(q) ||
        s.name.toLowerCase().includes(q) ||
        s.junction.toLowerCase().includes(q) ||
        s.zone.toLowerCase().includes(q)
      );
    });
  }, [signals, search, zoneFilter, statusFilter, densityFilter]);

  const modalSignal = signals.find((s) => s.id === selectedSignalId) || null;

  const handleConfirm = () => {
    if (!confirmState) return;
    if (confirmState.type === 'priority') {
      toggleSignalEmergencyPriority(confirmState.signal.id, Boolean(confirmState.enable));
    } else if (confirmState.light) {
      updateSignalLight(confirmState.signal.id, confirmState.light);
    }
    setConfirmState(null);
  };

  return (
    <div className="space-y-4 max-w-[1680px] mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl sm:text-2xl font-bold text-[#F1F5F9]">
              Traffic Signal Control Grid
            </h1>
            <span className="rounded-md border border-[#F59E0B]/40 bg-[#F59E0B]/15 px-2 py-0.5 text-[11px] font-bold text-[#FCD34D]">
              SIMULATED HARDWARE
            </span>
          </div>
          <p className="text-xs text-[#94A3B8] mt-0.5">
            Manage Bengaluru junction phases and simulate emergency green corridor priority
          </p>
        </div>
      </div>

      {/* Explicit Hardware Disclaimer */}
      <div className="flex items-center gap-2.5 rounded-xl border border-[#F59E0B]/35 bg-[#F59E0B]/10 px-4 py-2.5 text-xs text-[#FCD34D]">
        <AlertTriangle className="h-4 w-4 shrink-0" />
        <span>
          <strong>Simulation Notice:</strong> All traffic signal state switches and Priority
          Green activations are simulated in-app. No physical Bengaluru traffic signal
          controllers are modified without verified hardware integration.
        </span>
      </div>

      {/* Filters */}
      <div className="sertos-panel p-3.5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#64748B]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search signal ID, junction..."
            aria-label="Search traffic signals"
            className="w-full rounded-lg border border-[#1D3552] bg-[#061326] py-2 pl-9 pr-3 text-xs text-[#F1F5F9] placeholder-[#64748B] focus:border-[#24A8FF] focus:outline-none"
          />
        </div>

        <select
          aria-label="Filter by zone"
          value={zoneFilter}
          onChange={(e) => setZoneFilter(e.target.value)}
          className="rounded-lg border border-[#1D3552] bg-[#061326] px-3 py-2 text-xs text-[#E2E8F0] cursor-pointer"
        >
          {zones.map((z) => (
            <option key={z} value={z}>
              {z === 'All' ? 'All Traffic Zones' : z}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'All' | SignalHealth)}
          className="rounded-lg border border-[#1D3552] bg-[#061326] px-3 py-2 text-xs text-[#E2E8F0] cursor-pointer"
        >
          <option value="All">All Statuses</option>
          <option value="Online">Online</option>
          <option value="Offline">Offline</option>
        </select>

        <select
          aria-label="Filter by traffic density"
          value={densityFilter}
          onChange={(e) =>
            setDensityFilter(e.target.value as 'All' | TrafficDensity)
          }
          className="rounded-lg border border-[#1D3552] bg-[#061326] px-3 py-2 text-xs text-[#E2E8F0] cursor-pointer"
        >
          <option value="All">All Densities</option>
          <option value="Smooth">Smooth</option>
          <option value="Moderate">Moderate</option>
          <option value="Heavy">Heavy</option>
        </select>
      </div>

      {/* Signals Table */}
      <div className="sertos-panel overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#1D3552] bg-[#061326] text-[11px] uppercase tracking-wider text-[#94A3B8]">
              <tr>
                <th className="px-4 py-3">Signal ID</th>
                <th className="px-4 py-3">Location / Junction</th>
                <th className="px-4 py-3">Current Light</th>
                <th className="px-4 py-3">Traffic Density</th>
                <th className="px-4 py-3">Mode</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Last Update</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1D3552]/60">
              {filteredSignals.map((sig) => {
                const isPriority = sig.mode === 'Priority Green — Emergency Route';
                const isOnline = sig.status === 'Online';
                return (
                  <tr
                    key={sig.id}
                    className={`transition-colors hover:bg-[#0D1D32]/70 ${
                      isPriority ? 'bg-[#00D084]/5' : ''
                    }`}
                  >
                    <td className="px-4 py-3 font-mono-tabular font-bold text-[#F1F5F9]">
                      {sig.id}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-[#F1F5F9]">{sig.name}</p>
                      <p className="text-[11px] text-[#94A3B8]">
                        {sig.junction} • {sig.zone}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <div className="inline-flex items-center gap-2">
                        <div className="flex items-center gap-1 rounded-full border border-[#1D3552] bg-[#061326] px-2 py-1">
                          <span
                            className={`h-2.5 w-2.5 rounded-full ${
                              sig.currentLight === 'Red'
                                ? 'bg-[#EF4444] shadow-[0_0_6px_#EF4444]'
                                : 'bg-[#EF4444]/20'
                            }`}
                          />
                          <span
                            className={`h-2.5 w-2.5 rounded-full ${
                              sig.currentLight === 'Yellow'
                                ? 'bg-[#F59E0B] shadow-[0_0_6px_#F59E0B]'
                                : 'bg-[#F59E0B]/20'
                            }`}
                          />
                          <span
                            className={`h-2.5 w-2.5 rounded-full ${
                              sig.currentLight === 'Green'
                                ? 'bg-[#20E39A] shadow-[0_0_6px_#20E39A]'
                                : 'bg-[#20E39A]/20'
                            }`}
                          />
                        </div>
                        <span className="font-mono-tabular font-semibold text-[#F1F5F9]">
                          {isOnline ? `${sig.countdownSeconds}s` : '--'}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                          sig.trafficDensity === 'Smooth'
                            ? 'bg-[#00D084]/15 text-[#20E39A]'
                            : sig.trafficDensity === 'Moderate'
                            ? 'bg-[#F59E0B]/15 text-[#FCD34D]'
                            : 'bg-[#EF4444]/15 text-[#FCA5A5]'
                        }`}
                      >
                        {sig.trafficDensity}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={
                          isPriority
                            ? 'font-semibold text-[#20E39A]'
                            : 'text-[#CBD5E1]'
                        }
                      >
                        {sig.mode}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[10px] font-bold ${
                          isOnline
                            ? 'bg-[#00D084]/20 text-[#20E39A]'
                            : 'bg-[#EF4444]/20 text-[#FCA5A5]'
                        }`}
                      >
                        <RadioTower className="h-3 w-3" />
                        {sig.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono-tabular text-[#94A3B8]">
                      {sig.lastUpdate}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={!isOnline}
                          title={
                            isOnline
                              ? 'Toggle Priority Green Simulation'
                              : 'Signal offline — simulation unavailable'
                          }
                          onClick={() =>
                            setConfirmState({
                              signal: sig,
                              type: 'priority',
                              enable: !isPriority,
                            })
                          }
                          className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                            isPriority
                              ? 'border border-[#F59E0B]/40 bg-[#F59E0B]/15 text-[#FCD34D]'
                              : 'bg-[#00D084] text-[#020B18] hover:bg-[#20E39A]'
                          }`}
                        >
                          {isPriority ? 'Disable Priority' : 'Priority Green'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setSelectedSignalId(sig.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#1D3552] bg-[#061326] px-2.5 py-1 text-[11px] font-semibold text-[#24A8FF] hover:border-[#24A8FF] cursor-pointer"
                        >
                          <Eye className="h-3 w-3" />
                          Details
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Signal Detail Modal */}
      {modalSignal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="sertos-panel w-full max-w-lg p-5 space-y-4">
            <div className="flex items-start justify-between border-b border-[#1D3552] pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono-tabular text-sm font-bold text-[#24A8FF]">
                    {modalSignal.id}
                  </span>
                  <h3 className="text-base font-bold text-[#F1F5F9]">
                    {modalSignal.name}
                  </h3>
                </div>
                <p className="text-xs text-[#94A3B8] mt-0.5">{modalSignal.junction}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedSignalId(null)}
                aria-label="Close signal detail modal"
                className="rounded p-1 text-[#94A3B8] hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 rounded-xl border border-[#1D3552] bg-[#061326] p-3.5 text-xs">
              <div>
                <span className="text-[#94A3B8] flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-[#24A8FF]" /> GPS Coordinates
                </span>
                <p className="mt-0.5 font-mono-tabular text-[#F1F5F9]">
                  {modalSignal.coordinates[0].toFixed(4)}, {modalSignal.coordinates[1].toFixed(4)}
                </p>
              </div>
              <div>
                <span className="text-[#94A3B8]">Traffic Volume</span>
                <p className="mt-0.5 font-mono-tabular font-semibold text-[#F1F5F9]">
                  {modalSignal.trafficVolumePerHr.toLocaleString()} veh/hr
                </p>
              </div>
              <div>
                <span className="text-[#94A3B8]">Current State</span>
                <p className="mt-0.5 font-semibold text-[#20E39A]">
                  {modalSignal.currentLight} ({modalSignal.countdownSeconds}s)
                </p>
              </div>
              <div>
                <span className="text-[#94A3B8]">Cycle Timing</span>
                <p className="mt-0.5 font-mono-tabular text-[#E2E8F0]">
                  {modalSignal.cycleTiming}
                </p>
              </div>
              <div>
                <span className="text-[#94A3B8]">Connected Status</span>
                <p className="mt-0.5 text-[#FCD34D]">
                  {modalSignal.status} (Simulated Controller)
                </p>
              </div>
              <div>
                <span className="text-[#94A3B8]">Last Maintenance</span>
                <p className="mt-0.5 font-mono-tabular text-[#CBD5E1]">
                  {modalSignal.lastMaintenance}
                </p>
              </div>
            </div>

            <div className="text-xs">
              <span className="text-[#94A3B8] font-medium">Affected Routes:</span>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {modalSignal.affectedRoutes.map((r) => (
                  <span
                    key={r}
                    className="rounded-md border border-[#1D3552] bg-[#0D1D32] px-2 py-1 text-[11px] text-[#CBD5E1]"
                  >
                    {r}
                  </span>
                ))}
              </div>
            </div>

            {modalSignal.status === 'Online' && (
              <div className="border-t border-[#1D3552] pt-3 flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 text-[11px] text-[#FCD34D]">
                  <ShieldAlert className="h-3.5 w-3.5" />
                  Safe Simulated Phase Override:
                </span>
                <div className="flex items-center gap-1.5">
                  {(['Green', 'Yellow', 'Red'] as SignalLight[]).map((light) => (
                    <button
                      key={light}
                      type="button"
                      onClick={() =>
                        setConfirmState({ signal: modalSignal, type: 'light', light })
                      }
                      className="rounded-lg border border-[#1D3552] bg-[#0D1D32] px-3 py-1.5 text-xs font-semibold text-[#F1F5F9] hover:border-[#24A8FF] cursor-pointer"
                    >
                      Set {light}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(confirmState)}
        title="Confirm Simulated Signal Control"
        description={
          confirmState?.type === 'priority'
            ? `${confirmState.enable ? 'Activate' : 'Disable'} Priority Green Emergency simulation for ${confirmState.signal.name} (${confirmState.signal.id})?`
            : `Switch simulated signal ${confirmState?.signal.name} (${confirmState?.signal.id}) to ${confirmState?.light}?`
        }
        warningNote="Simulation Notice: No physical traffic signal hardware is integrated or controlled."
        confirmLabel="Confirm Simulation"
        variant="warning"
        onConfirm={handleConfirm}
        onCancel={() => setConfirmState(null)}
      />
    </div>
  );
};
