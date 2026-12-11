import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity,
  Bell,
  Lock,
  LogOut,
  RefreshCw,
  Save,
  Sliders,
  User,
} from 'lucide-react';
import { CCTV_CAMERAS } from '../data/bengaluruDemoData';
import { ENV_CONFIG } from '../config/env';
import { useAuth } from '../context/AuthContext';
import { useSertos } from '../context/SertosContext';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import type { SystemSettings } from '../types/sertos';

export const SettingsPage: React.FC = () => {
  const navigate = useNavigate();
  const { session, loginHistory, logout } = useAuth();
  const {
    isDemoMode,
    backendHealth,
    settings,
    updateSettings,
    checkBackendHealthNow,
  } = useSertos();

  const [draft, setDraft] = useState<SystemSettings>(settings);
  const [checkingHealth, setCheckingHealth] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(draft);
  };

  const handleRunDiagnostics = async () => {
    setCheckingHealth(true);
    await checkBackendHealthNow();
    setCheckingHealth(false);
  };

  const handleLogout = async () => {
    setLogoutOpen(false);
    await logout('Logged out successfully');
    navigate('/login', { replace: true });
  };

  return (
    <div className="space-y-4 max-w-5xl mx-auto">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-[#F1F5F9]">
          Control Console Settings
        </h1>
        <p className="text-xs text-[#94A3B8] mt-0.5">
          Manage officer session preferences, notification triggers, and system integration diagnostics
        </p>
      </div>

      {/* Officer Profile */}
      <section className="sertos-panel p-5">
        <div className="flex items-center gap-2 border-b border-[#1D3552] pb-3 mb-4">
          <User className="h-4 w-4 text-[#20E39A]" />
          <h2 className="text-base font-semibold text-[#F1F5F9]">Officer Profile</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
          <div>
            <span className="text-[#94A3B8]">Officer Name</span>
            <p className="mt-1 font-semibold text-[#F1F5F9]">{session?.officer.name}</p>
          </div>
          <div>
            <span className="text-[#94A3B8]">Officer ID / Badge</span>
            <p className="mt-1 font-mono-tabular font-semibold text-[#24A8FF]">
              {session?.officer.badgeNumber}
            </p>
          </div>
          <div>
            <span className="text-[#94A3B8]">Role</span>
            <p className="mt-1 font-semibold text-[#F1F5F9]">{session?.officer.role}</p>
          </div>
          <div>
            <span className="text-[#94A3B8]">Traffic Division</span>
            <p className="mt-1 text-[#CBD5E1]">{session?.officer.division}</p>
          </div>
          <div>
            <span className="text-[#94A3B8]">Assigned Zone</span>
            <p className="mt-1 text-[#CBD5E1]">{session?.officer.assignedZone}</p>
          </div>
          <div>
            <span className="text-[#94A3B8]">Contact Details</span>
            <p className="mt-1 text-[#CBD5E1]">
              {session?.officer.contactEmail} • {session?.officer.contactPhone}
            </p>
          </div>
        </div>
      </section>

      {/* Dashboard & Notification Preferences Form */}
      <form onSubmit={handleSave} className="space-y-4">
        <section className="sertos-panel p-5 space-y-4">
          <div className="flex items-center gap-2 border-b border-[#1D3552] pb-3">
            <Sliders className="h-4 w-4 text-[#24A8FF]" />
            <h2 className="text-base font-semibold text-[#F1F5F9]">
              Dashboard Preferences
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="space-y-2">
              <p className="font-semibold text-[#CBD5E1]">Default Map Overlays</p>
              {(
                [
                  ['traffic', 'Traffic Flow Layer'],
                  ['emergencyRoutes', 'Blue Emergency Routes'],
                  ['policeUnits', 'Police Unit Markers'],
                  ['incidents', 'Emergency Incident Markers'],
                ] as [keyof SystemSettings['defaultMapLayers'], string][]
              ).map(([key, label]) => (
                <label key={key} className="flex items-center gap-2 text-[#E2E8F0] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draft.defaultMapLayers[key]}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        defaultMapLayers: {
                          ...prev.defaultMapLayers,
                          [key]: e.target.checked,
                        },
                      }))
                    }
                    className="accent-[#00D084]"
                  />
                  {label}
                </label>
              ))}
            </div>

            <div className="space-y-3">
              <div>
                <label
                  htmlFor="default-camera-select"
                  className="block font-semibold text-[#CBD5E1] mb-1"
                >
                  CCTV Default Camera
                </label>
                <select
                  id="default-camera-select"
                  value={draft.defaultCameraId}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, defaultCameraId: e.target.value }))
                  }
                  className="w-full rounded-lg border border-[#1D3552] bg-[#061326] px-3 py-2 text-xs text-[#F1F5F9]"
                >
                  {CCTV_CAMERAS.map((cam) => (
                    <option key={cam.id} value={cam.id}>
                      {cam.id} — {cam.location}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="refresh-freq-select"
                  className="block font-semibold text-[#CBD5E1] mb-1"
                >
                  Telemetry Refresh Frequency
                </label>
                <select
                  id="refresh-freq-select"
                  value={draft.refreshFrequencySec}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      refreshFrequencySec: Number(e.target.value) as 5 | 10 | 30,
                    }))
                  }
                  className="w-full rounded-lg border border-[#1D3552] bg-[#061326] px-3 py-2 text-xs text-[#F1F5F9]"
                >
                  <option value={5}>Every 5 seconds</option>
                  <option value={10}>Every 10 seconds</option>
                  <option value={30}>Every 30 seconds</option>
                </select>
              </div>

              <label className="flex items-center gap-2 text-[#E2E8F0] cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={draft.alertSound}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, alertSound: e.target.checked }))
                  }
                  className="accent-[#00D084]"
                />
                Enable Audible Critical Emergency Chime
              </label>
            </div>
          </div>
        </section>

        <section className="sertos-panel p-5 space-y-3">
          <div className="flex items-center gap-2 border-b border-[#1D3552] pb-3">
            <Bell className="h-4 w-4 text-[#F59E0B]" />
            <h2 className="text-base font-semibold text-[#F1F5F9]">
              Notification Channels
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            {(
              [
                ['notifyEmergencyAlerts', 'Emergency Alerts'],
                ['notifyRouteCleared', 'Route Cleared Confirmations'],
                ['notifyAmbulanceNearing', 'Ambulance Nearing Hospital'],
                ['notifySignalChanges', 'Signal Status Changes'],
                ['notifyPoliceUnitUpdates', 'Police Unit Updates'],
              ] as [keyof SystemSettings, string][]
            ).map(([key, label]) => (
              <label key={key} className="flex items-center gap-2 text-[#E2E8F0] cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(draft[key])}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, [key]: e.target.checked }))
                  }
                  className="accent-[#00D084]"
                />
                {label}
              </label>
            ))}
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#00D084] hover:bg-[#20E39A] px-4 py-2 text-xs font-bold text-[#020B18] cursor-pointer"
            >
              <Save className="h-3.5 w-3.5" />
              Save Preferences
            </button>
          </div>
        </section>
      </form>

      {/* Honest System Status Diagnostics */}
      <section className="sertos-panel p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1D3552] pb-3">
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-[#20E39A]" />
            <h2 className="text-base font-semibold text-[#F1F5F9]">
              System Integration Status
            </h2>
          </div>
          <button
            type="button"
            onClick={() => void handleRunDiagnostics()}
            disabled={checkingHealth}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#1D3552] bg-[#061326] px-3 py-1.5 text-xs font-semibold text-[#24A8FF] hover:border-[#24A8FF] cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${checkingHealth ? 'animate-spin' : ''}`} />
            Check Backend Health
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          <div className="rounded-lg border border-[#1D3552] bg-[#061326] p-3">
            <span className="text-[#94A3B8]">Backend ({ENV_CONFIG.remoteBackendDisplayUrl})</span>
            <p
              className={`mt-1 font-semibold ${
                backendHealth.backendReachable ? 'text-[#20E39A]' : 'text-[#EF4444]'
              }`}
            >
              {backendHealth.backendStatusText}
            </p>
          </div>
          <div className="rounded-lg border border-[#1D3552] bg-[#061326] p-3">
            <span className="text-[#94A3B8]">Database</span>
            <p
              className={`mt-1 font-semibold ${
                backendHealth.databaseHealthy ? 'text-[#20E39A]' : 'text-[#EF4444]'
              }`}
            >
              {backendHealth.databaseHealthy ? 'Connected' : 'Disconnected / Unhealthy'}
            </p>
          </div>
          <div className="rounded-lg border border-[#1D3552] bg-[#061326] p-3">
            <span className="text-[#94A3B8]">GPS Telemetry</span>
            <p className="mt-1 font-semibold text-[#FCD34D]">
              {isDemoMode ? 'Demo Simulation' : 'Backend Mode'}
            </p>
          </div>
          <div className="rounded-lg border border-[#1D3552] bg-[#061326] p-3">
            <span className="text-[#94A3B8]">Map Service (OSM / CartoDB)</span>
            <p className="mt-1 font-semibold text-[#20E39A]">Connected</p>
          </div>
          <div className="rounded-lg border border-[#1D3552] bg-[#061326] p-3">
            <span className="text-[#94A3B8]">Signal Integration</span>
            <p className="mt-1 font-semibold text-[#FCD34D]">
              Simulated Only (No Hardware Link)
            </p>
          </div>
          <div className="rounded-lg border border-[#1D3552] bg-[#061326] p-3">
            <span className="text-[#94A3B8]">CCTV Feed</span>
            <p className="mt-1 font-semibold text-[#FCD34D]">
              Demo Simulation (No Live Stream)
            </p>
          </div>
        </div>
      </section>

      {/* Security & Session Info */}
      <section className="sertos-panel p-5 space-y-4">
        <div className="flex items-center gap-2 border-b border-[#1D3552] pb-3">
          <Lock className="h-4 w-4 text-[#EF4444]" />
          <h2 className="text-base font-semibold text-[#F1F5F9]">Security &amp; Session</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="space-y-2 rounded-lg border border-[#1D3552] bg-[#061326] p-3.5">
            <p className="font-semibold text-[#CBD5E1]">Active Session Details</p>
            <p className="text-[#94A3B8]">
              Authentication Mode:{' '}
              <strong className="text-[#F1F5F9]">
                {isDemoMode ? 'Demo Mode (Simulated)' : 'SERTOS Django JWT'}
              </strong>
            </p>
            <p className="text-[#94A3B8]">
              Login Time:{' '}
              <span className="font-mono-tabular text-[#CBD5E1]">
                {session?.loginTimestamp}
              </span>
            </p>
            <p className="text-[#94A3B8]">
              Session Persistence:{' '}
              <span className="text-[#CBD5E1]">
                {session?.rememberMe ? 'Remember Me (LocalStorage)' : 'Session Only'}
              </span>
            </p>
          </div>

          <div className="space-y-2 rounded-lg border border-[#1D3552] bg-[#061326] p-3.5">
            <p className="font-semibold text-[#CBD5E1]">Recent Session History</p>
            <ul className="space-y-1">
              {loginHistory.map((item, idx) => (
                <li key={idx} className="flex justify-between text-[11px] text-[#94A3B8]">
                  <span>
                    {item.officerId} ({item.mode})
                  </span>
                  <span className="font-mono-tabular">
                    {new Date(item.timestamp).toLocaleTimeString('en-IN', {
                      timeZone: 'Asia/Kolkata',
                      hour12: false,
                    })}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <button
            type="button"
            disabled
            title="Password change is disabled in Demo Mode and requires a supported backend password endpoint."
            className="rounded-lg border border-[#1D3552] bg-[#061326] px-3.5 py-2 text-xs font-semibold text-[#64748B] cursor-not-allowed"
          >
            Change Password (Disabled — Backend Endpoint Not Exposed)
          </button>

          <button
            type="button"
            onClick={() => setLogoutOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#EF4444] hover:bg-[#DC2626] px-4 py-2 text-xs font-bold text-white cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            Logout Session
          </button>
        </div>
      </section>

      <ConfirmDialog
        open={logoutOpen}
        title="Confirm Officer Logout"
        description="End your active SERTOS session and return to the Login screen?"
        confirmLabel="Logout"
        variant="danger"
        onConfirm={() => void handleLogout()}
        onCancel={() => setLogoutOpen(false)}
      />
    </div>
  );
};
