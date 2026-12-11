import { apiClient } from './client';
import type { BackendHealthStatus, EmergencyAlert, AppNotification } from '../../types/sertos';

type HealthApiResponse = {
  status?: string;
  database?: string;
  service?: string;
  environment?: string;
  timestamp?: string;
};

export async function fetchBackendHealth(): Promise<BackendHealthStatus> {
  const checkedAt = new Date().toLocaleTimeString('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour12: false,
  });

  try {
    const res = await apiClient.get<HealthApiResponse>('/api/health/', {
      validateStatus: (status) => status < 600,
    });
    const payload = res.data;
    const isDbHealthy =
      res.status === 200 &&
      payload?.status === 'healthy' &&
      (!payload.database || payload.database === 'healthy');

    return {
      backendReachable: true,
      backendStatusText:
        payload?.status === 'degraded'
          ? 'Backend Reachable (Degraded)'
          : payload?.status === 'healthy'
          ? 'Backend Connected'
          : `HTTP ${res.status}`,
      databaseHealthy: isDbHealthy,
      databaseDetail: payload?.database
        ? String(payload.database).slice(0, 140)
        : isDbHealthy
        ? 'Connected'
        : 'Unavailable',
      lastCheckedAt: checkedAt,
    };
  } catch {
    return {
      backendReachable: false,
      backendStatusText: 'Backend Unreachable',
      databaseHealthy: false,
      databaseDetail: 'Connection timed out or network unavailable',
      lastCheckedAt: checkedAt,
    };
  }
}

export async function fetchBackendEmergencies(): Promise<EmergencyAlert[] | null> {
  try {
    const res = await apiClient.get('/api/emergencies/');
    const raw = res.data?.data ?? res.data?.results ?? res.data;
    if (!Array.isArray(raw)) return null;
    return raw.map((item: Record<string, unknown>, idx: number) => ({
      id: String(item.id ?? `backend-em-${idx}`),
      incidentId: String(item.incident_id ?? item.code ?? `SRT-LIVE-${idx + 1}`),
      type: String(item.emergency_type ?? item.type ?? 'Medical Emergency'),
      condition: String(item.condition ?? item.description ?? 'Emergency dispatch active'),
      patient: String(item.patient_summary ?? item.patient ?? 'Confidential'),
      location: String(item.location ?? 'Bengaluru'),
      zone: String(item.zone ?? 'Bengaluru Metro'),
      coordinates: [
        Number(item.latitude ?? 12.9716),
        Number(item.longitude ?? 77.5946),
      ],
      hospital: String(item.hospital_name ?? item.hospital ?? 'Assigned Hospital'),
      hospitalCoordinates: [
        Number(item.hospital_latitude ?? 12.9789),
        Number(item.hospital_longitude ?? 77.6105),
      ],
      ambulanceId: String(item.ambulance_id ?? item.ambulance ?? 'SRT-UNIT'),
      priority: 'Critical',
      etaMinutes: Number(item.eta_minutes ?? 4),
      distanceKm: Number(item.distance_km ?? 2.1),
      timeReceived: String(item.created_at ?? new Date().toISOString()),
      status: 'In Progress',
      assignedUnit: item.assigned_unit ? String(item.assigned_unit) : null,
      policeResponseStatus: String(item.police_status ?? 'Active'),
      timeline: [],
      source: 'backend',
    }));
  } catch {
    return null;
  }
}

export async function fetchBackendNotifications(): Promise<AppNotification[] | null> {
  try {
    const res = await apiClient.get('/api/notifications/');
    const raw = res.data?.data ?? res.data?.results ?? res.data;
    if (!Array.isArray(raw)) return null;
    return raw.map((item: Record<string, unknown>, idx: number) => ({
      id: String(item.id ?? `backend-notif-${idx}`),
      category: 'New emergency',
      title: String(item.title ?? 'System Notification'),
      message: String(item.message ?? ''),
      timestamp: String(item.created_at ?? 'Just now'),
      read: Boolean(item.is_read ?? item.read ?? false),
      targetRoute: '/emergency-alerts',
    }));
  } catch {
    return null;
  }
}
