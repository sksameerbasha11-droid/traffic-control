import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  INITIAL_AMBULANCES,
  INITIAL_EMERGENCY_ALERTS,
  INITIAL_NOTIFICATIONS,
  INITIAL_POLICE_ACTIONS,
  INITIAL_POLICE_UNITS,
  INITIAL_SIGNALS,
  INITIAL_TRAFFIC_SERIES,
  NETWORK_BASE_OFFLINE,
  NETWORK_SIGNAL_TOTAL,
} from '../data/bengaluruDemoData';
import {
  fetchBackendEmergencies,
  fetchBackendHealth,
  fetchBackendNotifications,
} from '../services/api/sertosApi';
import type {
  AmbulanceStatus,
  AmbulanceUnit,
  AppNotification,
  BackendHealthStatus,
  EmergencyAlert,
  PoliceActionItem,
  PoliceUnit,
  RouteStageKey,
  SignalLight,
  SystemSettings,
  TrafficMetricPoint,
  TrafficSignal,
} from '../types/sertos';
import { useAuth } from './AuthContext';

export type ToastMessage = {
  id: string;
  title: string;
  description?: string;
  variant: 'success' | 'info' | 'warning' | 'error';
};

const DEFAULT_SETTINGS: SystemSettings = {
  defaultMapLayers: {
    traffic: true,
    emergencyRoutes: true,
    policeUnits: true,
    incidents: true,
  },
  alertSound: true,
  notifyEmergencyAlerts: true,
  notifyRouteCleared: true,
  notifyAmbulanceNearing: true,
  notifySignalChanges: true,
  notifyPoliceUnitUpdates: true,
  defaultCameraId: 'CAM-BLR-01',
  refreshFrequencySec: 10,
};

function nowIstTime(withSeconds = true): string {
  return new Date().toLocaleTimeString('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    ...(withSeconds ? { second: '2-digit' } : {}),
  });
}

function interpolatePosition(waypoints: [number, number][], progress: number): [number, number] {
  if (waypoints.length === 0) return [12.9735, 77.604];
  if (waypoints.length === 1 || progress <= 0) return waypoints[0];
  if (progress >= 1) return waypoints[waypoints.length - 1];

  const totalSegments = waypoints.length - 1;
  const scaled = progress * totalSegments;
  const idx = Math.min(Math.floor(scaled), totalSegments - 1);
  const localT = scaled - idx;
  const [lat1, lng1] = waypoints[idx];
  const [lat2, lng2] = waypoints[idx + 1];
  return [lat1 + (lat2 - lat1) * localT, lng1 + (lng2 - lng1) * localT];
}

function stageFromProgress(progress: number): {
  ambulanceStatus: AmbulanceStatus;
  stageKey: RouteStageKey;
} {
  if (progress >= 0.99) return { ambulanceStatus: 'Arrived', stageKey: 'Hospital Arrived' };
  if (progress >= 0.65)
    return { ambulanceStatus: 'Approaching Hospital', stageKey: 'Arriving Soon' };
  if (progress >= 0.25) return { ambulanceStatus: 'En Route', stageKey: 'On Route' };
  return { ambulanceStatus: 'Dispatched', stageKey: 'Dispatched' };
}

type SertosContextValue = {
  isDemoMode: boolean;
  backendHealth: BackendHealthStatus;
  alerts: EmergencyAlert[];
  ambulances: AmbulanceUnit[];
  signals: TrafficSignal[];
  policeUnits: PoliceUnit[];
  policeActions: PoliceActionItem[];
  notifications: AppNotification[];
  trafficSeries: TrafficMetricPoint[];
  settings: SystemSettings;
  selectedIncidentId: string;
  selectedAmbulanceId: string;
  toasts: ToastMessage[];
  lastRefreshedAt: string;
  isRefreshing: boolean;
  activeSignalStats: { online: number; total: number; offline: number };
  activeEmergencyCount: number;
  avgTrafficSpeed: number;
  avgDelayMin: number;
  unreadNotificationCount: number;

  setSelectedIncidentId: (incidentId: string) => void;
  setSelectedAmbulanceId: (ambulanceId: string) => void;
  pushToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
  refreshData: () => Promise<void>;
  checkBackendHealthNow: () => Promise<BackendHealthStatus>;

  acknowledgeAlert: (alertId: string) => void;
  assignPoliceUnit: (alertId: string, unitCode: string) => void;
  notifyNearbyUnits: (alertId: string) => void;
  resolveAlert: (alertId: string) => void;

  updateSignalLight: (signalId: string, light: SignalLight) => void;
  toggleSignalEmergencyPriority: (signalId: string, enable: boolean) => void;
  executeClearEmergencyRoute: (incidentId: string) => void;

  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  clearNotifications: () => void;
  updateSettings: (patch: Partial<SystemSettings>) => void;
  resetAmbulanceDemoLoop: (ambulanceId: string) => void;
};

const SertosContext = createContext<SertosContextValue | null>(null);

export const SertosProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { session, isAuthenticated } = useAuth();
  const isDemoMode = session?.mode !== 'backend_jwt';

  const [backendHealth, setBackendHealth] = useState<BackendHealthStatus>({
    backendReachable: false,
    backendStatusText: 'Checking...',
    databaseHealthy: false,
    databaseDetail: 'Pending verification',
    lastCheckedAt: '--:--:--',
  });

  const [alerts, setAlerts] = useState<EmergencyAlert[]>(INITIAL_EMERGENCY_ALERTS);
  const [ambulances, setAmbulances] = useState<AmbulanceUnit[]>(INITIAL_AMBULANCES);
  const [signals, setSignals] = useState<TrafficSignal[]>(INITIAL_SIGNALS);
  const [policeUnits, setPoliceUnits] = useState<PoliceUnit[]>(INITIAL_POLICE_UNITS);
  const [policeActions, setPoliceActions] =
    useState<PoliceActionItem[]>(INITIAL_POLICE_ACTIONS);
  const [notifications, setNotifications] =
    useState<AppNotification[]>(INITIAL_NOTIFICATIONS);
  const [trafficSeries, setTrafficSeries] =
    useState<TrafficMetricPoint[]>(INITIAL_TRAFFIC_SERIES);
  const [settings, setSettings] = useState<SystemSettings>(DEFAULT_SETTINGS);
  const [selectedIncidentId, setSelectedIncidentId] = useState<string>('SRT-20261125-0427');
  const [selectedAmbulanceId, setSelectedAmbulanceId] = useState<string>('SRT-1047');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [lastRefreshedAt, setLastRefreshedAt] = useState<string>(() => nowIstTime());
  const [isRefreshing, setIsRefreshing] = useState(false);

  const toastTimersRef = useRef<number[]>([]);

  const pushToast = useCallback((toast: Omit<ToastMessage, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
    const timer = window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4500);
    toastTimersRef.current.push(timer);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  // Reset all protected state immediately on logout
  useEffect(() => {
    if (!isAuthenticated) {
      setAlerts(INITIAL_EMERGENCY_ALERTS);
      setAmbulances(INITIAL_AMBULANCES);
      setSignals(INITIAL_SIGNALS);
      setPoliceUnits(INITIAL_POLICE_UNITS);
      setPoliceActions(INITIAL_POLICE_ACTIONS);
      setNotifications(INITIAL_NOTIFICATIONS);
      setTrafficSeries(INITIAL_TRAFFIC_SERIES);
      setSelectedIncidentId('SRT-20261125-0427');
      setSelectedAmbulanceId('SRT-1047');
      toastTimersRef.current.forEach((t) => window.clearTimeout(t));
      toastTimersRef.current = [];
      setToasts([]);
    }
  }, [isAuthenticated]);

  const checkBackendHealthNow = useCallback(async () => {
    const status = await fetchBackendHealth();
    setBackendHealth(status);
    return status;
  }, []);

  const refreshData = useCallback(async () => {
    if (!isAuthenticated) return;
    setIsRefreshing(true);
    try {
      const health = await checkBackendHealthNow();
      if (session?.mode === 'backend_jwt' && health.databaseHealthy) {
        const [liveEmergencies, liveNotifications] = await Promise.all([
          fetchBackendEmergencies(),
          fetchBackendNotifications(),
        ]);
        if (liveEmergencies && liveEmergencies.length > 0) {
          setAlerts(liveEmergencies);
        }
        if (liveNotifications) {
          setNotifications(liveNotifications);
        }
      }
      setLastRefreshedAt(nowIstTime());
    } finally {
      setIsRefreshing(false);
    }
  }, [isAuthenticated, session?.mode, checkBackendHealthNow]);

  // Initial backend health verification (safe even on login screen so status is honest)
  useEffect(() => {
    void checkBackendHealthNow();
  }, [checkBackendHealthNow]);

  // Active simulation & countdown loop — ONLY runs while authenticated
  useEffect(() => {
    if (!isAuthenticated) return;

    const signalTimer = window.setInterval(() => {
      setSignals((prev) =>
        prev.map((sig) => {
          if (sig.status !== 'Online') return sig;
          if (sig.countdownSeconds > 1) {
            return { ...sig, countdownSeconds: sig.countdownSeconds - 1 };
          }
          if (sig.mode === 'Priority Green — Emergency Route') {
            return { ...sig, currentLight: 'Green', countdownSeconds: 45 };
          }
          const nextLight: SignalLight =
            sig.currentLight === 'Green'
              ? 'Yellow'
              : sig.currentLight === 'Yellow'
              ? 'Red'
              : 'Green';
          const nextDuration = nextLight === 'Green' ? 45 : nextLight === 'Yellow' ? 5 : 40;
          return {
            ...sig,
            currentLight: nextLight,
            countdownSeconds: nextDuration,
            lastUpdate: 'Just now',
          };
        })
      );
    }, 1000);

    const movementTimer = window.setInterval(() => {
      if (!isDemoMode) return;
      setAmbulances((prev) =>
        prev.map((amb) => {
          if (amb.status === 'Arrived' || amb.status === 'Completed') return amb;
          const step = amb.id === 'SRT-1047' ? 0.015 : 0.025;
          const nextProgress = Math.min(1, amb.routeProgress + step);
          const nextPos = interpolatePosition(amb.routeWaypoints, nextProgress);
          const { ambulanceStatus, stageKey } = stageFromProgress(nextProgress);
          const remainingRatio = Math.max(0, 1 - nextProgress);
          const nextEta =
            nextProgress >= 1 ? 0 : Math.max(1, Math.round(remainingRatio * 5));
          const nextDist =
            nextProgress >= 1
              ? 0
              : Number((remainingRatio * 2.4).toFixed(1));

          const nextTimestamps = { ...amb.stageTimestamps };
          if (!nextTimestamps[stageKey]) {
            nextTimestamps[stageKey] = nowIstTime(false);
          }

          return {
            ...amb,
            routeProgress: nextProgress,
            currentPosition: nextPos,
            status: ambulanceStatus,
            etaMinutes: nextEta,
            distanceRemainingKm: nextDist,
            speedKmh: nextProgress >= 1 ? 0 : amb.speedKmh,
            stageTimestamps: nextTimestamps,
          };
        })
      );
    }, 3000);

    const pollMs = settings.refreshFrequencySec * 1000;
    const pollTimer = window.setInterval(() => {
      if (session?.mode === 'backend_jwt') {
        void refreshData();
      } else {
        // Subtle demo telemetry jitter on latest point
        setTrafficSeries((prev) => {
          const last = prev[prev.length - 1];
          const delta = Math.random() > 0.5 ? 1 : -1;
          const nextSpeed = Math.max(22, Math.min(46, last.speedKmh + delta));
          const nextDelay = Number(
            Math.max(1.8, Math.min(4.4, last.delayMin - delta * 0.1)).toFixed(1)
          );
          return [
            ...prev.slice(0, -1),
            { ...last, speedKmh: nextSpeed, delayMin: nextDelay },
          ];
        });
        setLastRefreshedAt(nowIstTime());
      }
    }, pollMs);

    return () => {
      window.clearInterval(signalTimer);
      window.clearInterval(movementTimer);
      window.clearInterval(pollTimer);
    };
  }, [isAuthenticated, isDemoMode, session?.mode, settings.refreshFrequencySec, refreshData]);

  // Synchronized Incident <-> Ambulance selection
  const handleSelectIncident = useCallback(
    (incidentId: string) => {
      setSelectedIncidentId(incidentId);
      const found = alerts.find((a) => a.incidentId === incidentId);
      if (found) setSelectedAmbulanceId(found.ambulanceId);
    },
    [alerts]
  );

  const handleSelectAmbulance = useCallback(
    (ambulanceId: string) => {
      setSelectedAmbulanceId(ambulanceId);
      const found = ambulances.find((a) => a.id === ambulanceId);
      if (found) setSelectedIncidentId(found.incidentId);
    },
    [ambulances]
  );

  const addActionAndNotification = useCallback(
    (
      action: Omit<PoliceActionItem, 'id' | 'timestamp'>,
      notif?: Omit<AppNotification, 'id' | 'timestamp' | 'read'>
    ) => {
      const ts = `${nowIstTime()} IST`;
      setPoliceActions((prev) => [
        { ...action, id: `pa-${Date.now()}`, timestamp: ts },
        ...prev,
      ]);
      if (notif) {
        setNotifications((prev) => [
          {
            ...notif,
            id: `notif-${Date.now()}`,
            timestamp: `${nowIstTime(false)} IST`,
            read: false,
          },
          ...prev,
        ]);
      }
    },
    []
  );

  const acknowledgeAlert = useCallback(
    (alertId: string) => {
      const target = alerts.find((a) => a.id === alertId || a.incidentId === alertId);
      if (!target) return;

      setAlerts((prev) =>
        prev.map((a) =>
          a.id === target.id
            ? {
                ...a,
                status: a.status === 'New' ? 'Acknowledged' : a.status,
                policeResponseStatus:
                  a.status === 'New'
                    ? 'Acknowledged by Traffic Command Desk'
                    : a.policeResponseStatus,
                timeline: [
                  ...a.timeline,
                  {
                    id: `tl-${Date.now()}`,
                    time: nowIstTime(),
                    title: 'Alert Acknowledged',
                    detail: `Traffic command acknowledged ${target.incidentId}.`,
                    actor: session?.officer.name || 'Traffic Inspector',
                  },
                ],
              }
            : a
        )
      );

      addActionAndNotification(
        {
          title: `Emergency Acknowledged (${target.incidentId})`,
          description: `${target.type} at ${target.location} acknowledged by control room.`,
          status: 'completed',
          incidentId: target.incidentId,
        },
        {
          category: 'Police unit assigned',
          title: `Alert Acknowledged — ${target.incidentId}`,
          message: `${target.type} at ${target.location} marked Acknowledged.`,
          incidentId: target.incidentId,
          targetRoute: '/emergency-alerts',
        }
      );

      pushToast({
        title: `Alert ${target.incidentId} acknowledged`,
        description: 'Dashboard details, notifications, and police action log updated.',
        variant: 'success',
      });
    },
    [alerts, session?.officer.name, addActionAndNotification, pushToast]
  );

  const assignPoliceUnit = useCallback(
    (alertId: string, unitCode: string) => {
      const target = alerts.find((a) => a.id === alertId || a.incidentId === alertId);
      if (!target) return;

      setAlerts((prev) =>
        prev.map((a) =>
          a.id === target.id
            ? {
                ...a,
                status: a.status === 'New' ? 'In Progress' : a.status,
                assignedUnit: unitCode,
                policeResponseStatus: `Unit ${unitCode} dispatched for corridor clearance`,
                timeline: [
                  ...a.timeline,
                  {
                    id: `tl-${Date.now()}`,
                    time: nowIstTime(),
                    title: `Unit ${unitCode} Assigned`,
                    detail: `Traffic unit dispatched to ${target.location}.`,
                    actor: session?.officer.name || 'Traffic Inspector',
                  },
                ],
              }
            : a
        )
      );

      setPoliceUnits((prev) =>
        prev.map((u) =>
          u.unitCode === unitCode
            ? { ...u, status: 'Escorting', assignedIncidentId: target.incidentId }
            : u
        )
      );

      addActionAndNotification(
        {
          title: `Unit ${unitCode} Assigned`,
          description: `Dispatched to escort ${target.ambulanceId} towards ${target.hospital}.`,
          status: 'completed',
          incidentId: target.incidentId,
          notifiedUnits: [unitCode],
        },
        {
          category: 'Police unit assigned',
          title: `${unitCode} Assigned to ${target.incidentId}`,
          message: `Escorting ${target.ambulanceId} near ${target.location}.`,
          incidentId: target.incidentId,
          targetRoute: '/emergency-alerts',
        }
      );

      pushToast({
        title: `Unit ${unitCode} assigned`,
        description: `Escorting ${target.ambulanceId} on ${target.location}.`,
        variant: 'info',
      });
    },
    [alerts, session?.officer.name, addActionAndNotification, pushToast]
  );

  const notifyNearbyUnits = useCallback(
    (alertId: string) => {
      const target = alerts.find((a) => a.id === alertId || a.incidentId === alertId);
      if (!target) return;

      addActionAndNotification(
        {
          title: `Nearby Units Notified (${target.zone})`,
          description: `Broadcast sent to patrol units near ${target.location} to hold cross-traffic.`,
          status: 'completed',
          incidentId: target.incidentId,
          notifiedUnits: ['BTP-DELTA-04', 'BTP-DELTA-09', 'BTP-EAST-11'],
        },
        {
          category: 'Police unit assigned',
          title: `Proximity Broadcast Sent — ${target.zone}`,
          message: `Nearby patrol units alerted for ${target.ambulanceId}.`,
          incidentId: target.incidentId,
          targetRoute: '/emergency-alerts',
        }
      );

      pushToast({
        title: 'Nearby police units notified',
        description: `Corridor hold advisory sent across ${target.zone}.`,
        variant: 'info',
      });
    },
    [alerts, addActionAndNotification, pushToast]
  );

  const resolveAlert = useCallback(
    (alertId: string) => {
      const target = alerts.find((a) => a.id === alertId || a.incidentId === alertId);
      if (!target) return;

      setAlerts((prev) =>
        prev.map((a) =>
          a.id === target.id
            ? {
                ...a,
                status: 'Resolved',
                etaMinutes: 0,
                distanceKm: 0,
                policeResponseStatus: 'Incident resolved — corridor restored to normal cycle',
                timeline: [
                  ...a.timeline,
                  {
                    id: `tl-${Date.now()}`,
                    time: nowIstTime(),
                    title: 'Emergency Resolved',
                    detail: `Ambulance handover verified at ${target.hospital}.`,
                    actor: session?.officer.name || 'Traffic Inspector',
                  },
                ],
              }
            : a
        )
      );

      setAmbulances((prev) =>
        prev.map((amb) =>
          amb.id === target.ambulanceId
            ? {
                ...amb,
                status: 'Arrived',
                routeProgress: 1,
                currentPosition: amb.hospitalCoordinates,
                etaMinutes: 0,
                distanceRemainingKm: 0,
                speedKmh: 0,
                stageTimestamps: {
                  ...amb.stageTimestamps,
                  Dispatched: amb.stageTimestamps.Dispatched || '14:25',
                  'On Route': amb.stageTimestamps['On Route'] || '14:26',
                  'Arriving Soon': amb.stageTimestamps['Arriving Soon'] || '14:28',
                  'Hospital Arrived': nowIstTime(false),
                },
              }
            : amb
        )
      );

      addActionAndNotification(
        {
          title: `Incident Resolved (${target.incidentId})`,
          description: `Normal traffic signal phasing restored after ${target.ambulanceId} arrival.`,
          status: 'completed',
          incidentId: target.incidentId,
        },
        {
          category: 'Route cleared',
          title: `Incident Resolved — ${target.incidentId}`,
          message: `${target.ambulanceId} arrived at ${target.hospital}.`,
          incidentId: target.incidentId,
          targetRoute: '/emergency-alerts',
        }
      );

      pushToast({
        title: `Incident ${target.incidentId} marked resolved`,
        description: 'Ambulance timeline & route status updated.',
        variant: 'success',
      });
    },
    [alerts, session?.officer.name, addActionAndNotification, pushToast]
  );

  const updateSignalLight = useCallback(
    (signalId: string, light: SignalLight) => {
      const sig = signals.find((s) => s.id === signalId);
      if (!sig || sig.status !== 'Online') return;

      setSignals((prev) =>
        prev.map((s) =>
          s.id === signalId
            ? {
                ...s,
                currentLight: light,
                mode: 'Manual Override',
                countdownSeconds: light === 'Yellow' ? 5 : 40,
                lastUpdate: 'Just now',
              }
            : s
        )
      );

      addActionAndNotification({
        title: `Signal Simulated: ${sig.name} → ${light}`,
        description: `Manual safe phase switch (Demo Simulation) on ${sig.id}.`,
        status: 'completed',
        affectedSignals: [`${sig.name} (${sig.id})`],
      });

      pushToast({
        title: `${sig.name} simulated light set to ${light}`,
        description: 'Demo simulation only — no physical signal hardware connected.',
        variant: 'info',
      });
    },
    [signals, addActionAndNotification, pushToast]
  );

  const toggleSignalEmergencyPriority = useCallback(
    (signalId: string, enable: boolean) => {
      const sig = signals.find((s) => s.id === signalId);
      if (!sig || sig.status !== 'Online') return;

      setSignals((prev) =>
        prev.map((s) =>
          s.id === signalId
            ? {
                ...s,
                currentLight: enable ? 'Green' : 'Red',
                mode: enable ? 'Priority Green — Emergency Route' : 'Normal',
                countdownSeconds: enable ? 45 : 30,
                lastUpdate: 'Just now',
              }
            : s
        )
      );

      addActionAndNotification(
        {
          title: enable
            ? `Priority Green Activated — ${sig.name}`
            : `Priority Green Disabled — ${sig.name}`,
          description: enable
            ? `Emergency green wave simulation engaged on ${sig.id} (45s hold).`
            : `${sig.id} returned to normal adaptive signal timing.`,
          status: 'completed',
          affectedSignals: [`${sig.name} (${sig.id})`],
        },
        {
          category: 'Signal update',
          title: enable
            ? `${sig.name} Priority Green (Sim)`
            : `${sig.name} Returned to Normal`,
          message: `Signal ${sig.id} updated by traffic control officer.`,
          targetRoute: '/traffic-control',
        }
      );

      pushToast({
        title: enable
          ? `Priority Green active at ${sig.name} (Simulation)`
          : `Priority Green disabled at ${sig.name}`,
        variant: enable ? 'success' : 'warning',
      });
    },
    [signals, addActionAndNotification, pushToast]
  );

  const executeClearEmergencyRoute = useCallback(
    (incidentId: string) => {
      const target = alerts.find((a) => a.incidentId === incidentId) || alerts[0];
      if (!target) return;

      setSignals((prev) =>
        prev.map((s) =>
          s.id === 'SIG-BLR-01' || s.id === 'SIG-BLR-03'
            ? {
                ...s,
                status: 'Online',
                currentLight: 'Green',
                mode: 'Priority Green — Emergency Route',
                countdownSeconds: 45,
                lastUpdate: 'Just now',
              }
            : s
        )
      );

      setAlerts((prev) =>
        prev.map((a) =>
          a.incidentId === target.incidentId
            ? {
                ...a,
                status: 'In Progress',
                policeResponseStatus:
                  'Simulated Green Corridor Cleared — Priority Signals Active',
                timeline: [
                  ...a.timeline,
                  {
                    id: `tl-${Date.now()}`,
                    time: nowIstTime(),
                    title: 'Emergency Route Cleared (Sim)',
                    detail:
                      'MG Road & Trinity Circle prioritized; patrol units BTP-DELTA-04 & BTP-DELTA-09 notified.',
                    actor: session?.officer.name || 'Traffic Inspector',
                  },
                ],
              }
            : a
        )
      );

      setPoliceActions((prev) => [
        {
          id: `pa-${Date.now()}`,
          title: 'Emergency Corridor Cleared',
          description: `Route cleared for ${target.ambulanceId} (${target.incidentId}) to ${target.hospital}.`,
          timestamp: `${nowIstTime()} IST`,
          status: 'completed',
          incidentId: target.incidentId,
          affectedSignals: ['MG Road (SIG-BLR-01)', 'Trinity Circle (SIG-BLR-03)'],
          notifiedUnits: ['BTP-DELTA-04', 'BTP-DELTA-09'],
        },
        ...prev.map((item) =>
          item.status === 'pending'
            ? {
                ...item,
                status: 'completed' as const,
                title: 'Alerts Delivered to Nearby Units',
              }
            : item
        ),
      ]);

      setNotifications((prev) => [
        {
          id: `notif-${Date.now()}`,
          category: 'Route cleared',
          title: `Route Cleared for ${target.ambulanceId}`,
          message: `MG Road & Trinity Circle signals optimized in demo corridor simulation.`,
          timestamp: `${nowIstTime(false)} IST`,
          read: false,
          incidentId: target.incidentId,
          targetRoute: '/dashboard',
        },
        ...prev,
      ]);

      pushToast({
        title: `Emergency route cleared for ${target.ambulanceId}`,
        description: 'Signals prioritized and nearby police units notified (Demo Simulation).',
        variant: 'success',
      });
    },
    [alerts, session?.officer.name, pushToast]
  );

  const resetAmbulanceDemoLoop = useCallback(
    (ambulanceId: string) => {
      setAmbulances((prev) =>
        prev.map((amb) =>
          amb.id === ambulanceId
            ? {
                ...amb,
                routeProgress: 0.25,
                currentPosition: interpolatePosition(amb.routeWaypoints, 0.25),
                status: 'En Route',
                speedKmh: 42,
                etaMinutes: 3,
                distanceRemainingKm: 1.6,
                stageTimestamps: {
                  Dispatched: nowIstTime(false),
                  'On Route': nowIstTime(false),
                  'Arriving Soon': null,
                  'Hospital Arrived': null,
                },
              }
            : amb
        )
      );
      pushToast({
        title: `${ambulanceId} demo route restarted`,
        variant: 'info',
      });
    },
    [pushToast]
  );

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const clearNotifications = useCallback(() => {
    setNotifications([]);
  }, []);

  const updateSettings = useCallback(
    (patch: Partial<SystemSettings>) => {
      setSettings((prev) => ({ ...prev, ...patch }));
      pushToast({
        title: 'Dashboard preferences saved',
        variant: 'success',
      });
    },
    [pushToast]
  );

  const activeSignalStats = useMemo(() => {
    const detailedOffline = signals.filter((s) => s.status !== 'Online').length;
    const offline = detailedOffline + NETWORK_BASE_OFFLINE;
    const online = Math.max(0, NETWORK_SIGNAL_TOTAL - offline);
    return { online, total: NETWORK_SIGNAL_TOTAL, offline };
  }, [signals]);

  const activeEmergencyCount = useMemo(
    () => alerts.filter((a) => a.status !== 'Resolved').length,
    [alerts]
  );

  const avgTrafficSpeed = useMemo(() => {
    const latest = trafficSeries[trafficSeries.length - 1];
    return latest ? latest.speedKmh : 32;
  }, [trafficSeries]);

  const avgDelayMin = useMemo(() => {
    const latest = trafficSeries[trafficSeries.length - 1];
    return latest ? latest.delayMin : 2.8;
  }, [trafficSeries]);

  const unreadNotificationCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  return (
    <SertosContext.Provider
      value={{
        isDemoMode,
        backendHealth,
        alerts,
        ambulances,
        signals,
        policeUnits,
        policeActions,
        notifications,
        trafficSeries,
        settings,
        selectedIncidentId,
        selectedAmbulanceId,
        toasts,
        lastRefreshedAt,
        isRefreshing,
        activeSignalStats,
        activeEmergencyCount,
        avgTrafficSpeed,
        avgDelayMin,
        unreadNotificationCount,
        setSelectedIncidentId: handleSelectIncident,
        setSelectedAmbulanceId: handleSelectAmbulance,
        pushToast,
        dismissToast,
        refreshData,
        checkBackendHealthNow,
        acknowledgeAlert,
        assignPoliceUnit,
        notifyNearbyUnits,
        resolveAlert,
        updateSignalLight,
        toggleSignalEmergencyPriority,
        executeClearEmergencyRoute,
        markNotificationRead,
        markAllNotificationsRead,
        clearNotifications,
        updateSettings,
        resetAmbulanceDemoLoop,
      }}
    >
      {children}
    </SertosContext.Provider>
  );
};

export function useSertos(): SertosContextValue {
  const ctx = useContext(SertosContext);
  if (!ctx) throw new Error('useSertos must be used inside SertosProvider');
  return ctx;
}
