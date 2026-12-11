import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowUpDown,
  Bell,
  CheckCircle2,
  Eye,
  Navigation,
  RefreshCw,
  Search,
  Shield,
} from 'lucide-react';
import { useSertos } from '../context/SertosContext';
import { EmergencyDetailsDrawer } from '../components/emergency/EmergencyDetailsDrawer';
import type { AlertStatus, EmergencyAlert, EmergencySeverity } from '../types/sertos';

export const EmergencyAlertsPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    isDemoMode,
    alerts,
    policeUnits,
    isRefreshing,
    refreshData,
    acknowledgeAlert,
    assignPoliceUnit,
    notifyNearbyUnits,
    resolveAlert,
    setSelectedIncidentId,
  } = useSertos();

  const [search, setSearch] = useState('');
  const [severityFilter, setSeverityFilter] = useState<'All' | EmergencySeverity>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | AlertStatus>('All');
  const [zoneFilter, setZoneFilter] = useState<string>('All');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');
  const [drawerAlertId, setDrawerAlertId] = useState<string | null>(null);
  const [unitSelections, setUnitSelections] = useState<Record<string, string>>({});

  const zones = useMemo(
    () => ['All', ...Array.from(new Set(alerts.map((a) => a.zone)))],
    [alerts]
  );

  const filteredAlerts = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = alerts.filter((a) => {
      if (severityFilter !== 'All' && a.priority !== severityFilter) return false;
      if (statusFilter !== 'All' && a.status !== statusFilter) return false;
      if (zoneFilter !== 'All' && a.zone !== zoneFilter) return false;
      if (!q) return true;
      return (
        a.incidentId.toLowerCase().includes(q) ||
        a.type.toLowerCase().includes(q) ||
        a.location.toLowerCase().includes(q) ||
        a.ambulanceId.toLowerCase().includes(q) ||
        a.hospital.toLowerCase().includes(q)
      );
    });
    return sortOrder === 'newest' ? list : [...list].reverse();
  }, [alerts, search, severityFilter, statusFilter, zoneFilter, sortOrder]);

  const drawerAlert: EmergencyAlert | null =
    alerts.find((a) => a.id === drawerAlertId) || null;

  const handleViewRoute = (alert: EmergencyAlert) => {
    setSelectedIncidentId(alert.incidentId);
    navigate('/ambulance-tracking');
  };

  return (
    <div className="space-y-4 max-w-[1680px] mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl sm:text-2xl font-bold text-[#F1F5F9]">
              Emergency Alerts Queue
            </h1>
            {isDemoMode && (
              <span className="rounded-md border border-[#F59E0B]/40 bg-[#F59E0B]/15 px-2 py-0.5 text-[11px] font-bold text-[#FCD34D]">
                DEMO DATA
              </span>
            )}
          </div>
          <p className="text-xs text-[#94A3B8] mt-0.5">
            Coordinate ambulance emergencies, assign traffic units, and clear Bengaluru corridors
          </p>
        </div>

        <button
          type="button"
          onClick={() => void refreshData()}
          disabled={isRefreshing}
          className="inline-flex items-center gap-2 rounded-lg border border-[#1D3552] bg-[#0A1729] px-3.5 py-2 text-xs font-semibold text-[#F1F5F9] hover:border-[#24A8FF] cursor-pointer"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin text-[#20E39A]' : ''}`} />
          Refresh Alerts
        </button>
      </div>

      {/* Filters Toolbar */}
      <div className="sertos-panel p-3.5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5">
        <div className="relative lg:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#64748B]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search incident, ambulance, hospital..."
            aria-label="Search emergency alerts"
            className="w-full rounded-lg border border-[#1D3552] bg-[#061326] py-2 pl-9 pr-3 text-xs text-[#F1F5F9] placeholder-[#64748B] focus:border-[#24A8FF] focus:outline-none"
          />
        </div>

        <select
          aria-label="Filter by severity"
          value={severityFilter}
          onChange={(e) =>
            setSeverityFilter(e.target.value as 'All' | EmergencySeverity)
          }
          className="rounded-lg border border-[#1D3552] bg-[#061326] px-3 py-2 text-xs text-[#E2E8F0] focus:border-[#24A8FF] focus:outline-none cursor-pointer"
        >
          <option value="All">All Severities</option>
          <option value="Critical">Critical</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>

        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'All' | AlertStatus)}
          className="rounded-lg border border-[#1D3552] bg-[#061326] px-3 py-2 text-xs text-[#E2E8F0] focus:border-[#24A8FF] focus:outline-none cursor-pointer"
        >
          <option value="All">All Statuses</option>
          <option value="New">New</option>
          <option value="Acknowledged">Acknowledged</option>
          <option value="In Progress">In Progress</option>
          <option value="Resolved">Resolved</option>
        </select>

        <select
          aria-label="Filter by location zone"
          value={zoneFilter}
          onChange={(e) => setZoneFilter(e.target.value)}
          className="rounded-lg border border-[#1D3552] bg-[#061326] px-3 py-2 text-xs text-[#E2E8F0] focus:border-[#24A8FF] focus:outline-none cursor-pointer"
        >
          {zones.map((z) => (
            <option key={z} value={z}>
              {z === 'All' ? 'All Locations / Zones' : z}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={() =>
            setSortOrder((prev) => (prev === 'newest' ? 'oldest' : 'newest'))
          }
          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#1D3552] bg-[#061326] px-3 py-2 text-xs font-medium text-[#CBD5E1] hover:border-[#24A8FF] cursor-pointer"
        >
          <ArrowUpDown className="h-3.5 w-3.5 text-[#24A8FF]" />
          {sortOrder === 'newest' ? 'Newest First' : 'Oldest First'}
        </button>
      </div>

      {/* Responsive Alerts List */}
      <div className="space-y-3">
        {filteredAlerts.length === 0 ? (
          <div className="sertos-panel p-10 text-center text-sm text-[#94A3B8]">
            No emergency alerts match your current filters.
          </div>
        ) : (
          filteredAlerts.map((alert) => {
            const selectedUnit =
              unitSelections[alert.id] ||
              alert.assignedUnit ||
              policeUnits[0]?.unitCode ||
              'BTP-DELTA-04';

            return (
              <article
                key={alert.id}
                className="sertos-panel sertos-panel-hover p-4 space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono-tabular text-sm font-bold text-[#F1F5F9]">
                        {alert.incidentId}
                      </span>
                      <span
                        className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
                          alert.priority === 'Critical'
                            ? 'bg-[#EF4444] text-white'
                            : alert.priority === 'High'
                            ? 'bg-[#F59E0B] text-[#020B18]'
                            : alert.priority === 'Medium'
                            ? 'bg-[#24A8FF]/25 text-[#24A8FF]'
                            : 'bg-[#334155] text-[#CBD5E1]'
                        }`}
                      >
                        {alert.priority}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold border ${
                          alert.status === 'Resolved'
                            ? 'border-[#00D084]/40 bg-[#00D084]/15 text-[#20E39A]'
                            : alert.status === 'In Progress'
                            ? 'border-[#24A8FF]/40 bg-[#24A8FF]/15 text-[#24A8FF]'
                            : alert.status === 'Acknowledged'
                            ? 'border-[#F59E0B]/40 bg-[#F59E0B]/15 text-[#FCD34D]'
                            : 'border-[#EF4444]/40 bg-[#EF4444]/15 text-[#FCA5A5]'
                        }`}
                      >
                        {alert.status}
                      </span>
                    </div>
                    <h2 className="text-sm font-semibold text-[#F1F5F9]">
                      {alert.type} — {alert.location}
                    </h2>
                  </div>

                  <span className="font-mono-tabular text-xs text-[#94A3B8]">
                    Received: {alert.timeReceived}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-lg border border-[#1D3552]/70 bg-[#061326] p-3 text-xs">
                  <div>
                    <span className="text-[11px] text-[#94A3B8]">Ambulance</span>
                    <p className="font-mono-tabular font-semibold text-[#24A8FF]">
                      {alert.ambulanceId}
                    </p>
                  </div>
                  <div>
                    <span className="text-[11px] text-[#94A3B8]">Destination Hospital</span>
                    <p className="font-semibold text-[#F1F5F9] truncate">{alert.hospital}</p>
                  </div>
                  <div>
                    <span className="text-[11px] text-[#94A3B8]">ETA / Distance</span>
                    <p className="font-mono-tabular font-semibold text-[#20E39A]">
                      {alert.etaMinutes} min • {alert.distanceKm} km
                    </p>
                  </div>
                  <div>
                    <span className="text-[11px] text-[#94A3B8]">Assigned Police Unit</span>
                    <p className="font-semibold text-[#E2E8F0]">
                      {alert.assignedUnit || 'Unassigned'}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <div className="flex flex-wrap items-center gap-2">
                    {alert.status === 'New' && (
                      <button
                        type="button"
                        onClick={() => acknowledgeAlert(alert.id)}
                        className="rounded-lg bg-[#24A8FF] hover:bg-[#52BAFF] px-3 py-1.5 text-xs font-bold text-[#020B18] cursor-pointer"
                      >
                        Acknowledge Alert
                      </button>
                    )}

                    <div className="flex items-center gap-1">
                      <select
                        aria-label={`Select police unit for ${alert.incidentId}`}
                        value={selectedUnit}
                        onChange={(e) =>
                          setUnitSelections((prev) => ({
                            ...prev,
                            [alert.id]: e.target.value,
                          }))
                        }
                        className="rounded-lg border border-[#1D3552] bg-[#061326] px-2 py-1.5 text-xs text-[#E2E8F0] cursor-pointer"
                      >
                        {policeUnits.map((u) => (
                          <option key={u.id} value={u.unitCode}>
                            {u.unitCode}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => assignPoliceUnit(alert.id, selectedUnit)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#1D3552] bg-[#0D1D32] px-2.5 py-1.5 text-xs font-semibold text-[#F1F5F9] hover:border-[#24A8FF] cursor-pointer"
                      >
                        <Shield className="h-3.5 w-3.5 text-[#24A8FF]" />
                        Assign Unit
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => notifyNearbyUnits(alert.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#1D3552] bg-[#0D1D32] px-2.5 py-1.5 text-xs font-semibold text-[#FCD34D] hover:border-[#F59E0B] cursor-pointer"
                    >
                      <Bell className="h-3.5 w-3.5" />
                      Notify Nearby Units
                    </button>

                    {alert.status !== 'Resolved' && (
                      <button
                        type="button"
                        onClick={() => resolveAlert(alert.id)}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#00D084] hover:bg-[#20E39A] px-3 py-1.5 text-xs font-bold text-[#020B18] cursor-pointer"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Mark Resolved
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleViewRoute(alert)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#1D3552] bg-[#061326] px-3 py-1.5 text-xs font-semibold text-[#24A8FF] hover:border-[#24A8FF] cursor-pointer"
                    >
                      <Navigation className="h-3.5 w-3.5" />
                      View Route
                    </button>
                    <button
                      type="button"
                      onClick={() => setDrawerAlertId(alert.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#1D3552] bg-[#061326] px-3 py-1.5 text-xs font-semibold text-[#F1F5F9] hover:border-[#20E39A] cursor-pointer"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      Details
                    </button>
                  </div>
                </div>
              </article>
            );
          })
        )}
      </div>

      <EmergencyDetailsDrawer
        alert={drawerAlert}
        onClose={() => setDrawerAlertId(null)}
      />
    </div>
  );
};
