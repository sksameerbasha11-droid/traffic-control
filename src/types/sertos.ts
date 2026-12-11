export type AuthMode = 'backend_jwt' | 'demo';

export type OfficerProfile = {
  id: string;
  username: string;
  name: string;
  role: string;
  division: string;
  assignedZone: string;
  badgeNumber: string;
  contactEmail: string;
  contactPhone: string;
  accountStatus: 'Active' | 'On Duty' | 'Demo Session';
};

export type AuthSession = {
  mode: AuthMode;
  accessToken: string;
  refreshToken?: string;
  expiresAt: number;
  rememberMe: boolean;
  officer: OfficerProfile;
  loginTimestamp: string;
};

export type EmergencySeverity = 'Critical' | 'High' | 'Medium' | 'Low';
export type AlertStatus = 'New' | 'Acknowledged' | 'In Progress' | 'Resolved';

export type RouteStageKey = 'Dispatched' | 'On Route' | 'Arriving Soon' | 'Hospital Arrived';

export type TimelineEvent = {
  id: string;
  time: string;
  title: string;
  detail: string;
  actor: string;
};

export type EmergencyAlert = {
  id: string;
  incidentId: string;
  type: string;
  condition: string;
  patient: string;
  location: string;
  zone: string;
  coordinates: [number, number];
  hospital: string;
  hospitalCoordinates: [number, number];
  hospitalBedsAvailable?: number;
  ambulanceId: string;
  priority: EmergencySeverity;
  etaMinutes: number;
  distanceKm: number;
  timeReceived: string;
  status: AlertStatus;
  assignedUnit: string | null;
  policeResponseStatus: string;
  timeline: TimelineEvent[];
  source: 'demo' | 'backend';
};

export type AmbulanceStatus =
  | 'Dispatched'
  | 'En Route'
  | 'Approaching Hospital'
  | 'Arrived'
  | 'Completed';

export type AmbulanceUnit = {
  id: string;
  callSign: string;
  incidentId: string;
  status: AmbulanceStatus;
  speedKmh: number;
  etaMinutes: number;
  distanceRemainingKm: number;
  destinationHospital: string;
  hospitalCoordinates: [number, number];
  currentPosition: [number, number];
  routeWaypoints: [number, number][];
  routeProgress: number; // 0..1 along routeWaypoints
  stageTimestamps: Record<RouteStageKey, string | null>;
  driverName: string;
  paramedicTeam: string;
  source: 'demo' | 'backend';
};

export type SignalLight = 'Red' | 'Yellow' | 'Green';
export type SignalMode = 'Normal' | 'Priority Green — Emergency Route' | 'Manual Override';
export type SignalHealth = 'Online' | 'Offline' | 'Maintenance';
export type TrafficDensity = 'Smooth' | 'Moderate' | 'Heavy';

export type TrafficSignal = {
  id: string;
  name: string;
  junction: string;
  zone: string;
  coordinates: [number, number];
  currentLight: SignalLight;
  trafficDensity: TrafficDensity;
  trafficVolumePerHr: number;
  mode: SignalMode;
  status: SignalHealth;
  countdownSeconds: number;
  cycleTiming: string;
  lastUpdate: string;
  lastMaintenance: string;
  affectedRoutes: string[];
  isSimulatedHardware: true;
};

export type PoliceUnit = {
  id: string;
  unitCode: string;
  officerInCharge: string;
  zone: string;
  coordinates: [number, number];
  status: 'Available' | 'Escorting' | 'Clearing Junction' | 'Patrol';
  assignedIncidentId?: string;
};

export type PoliceActionItem = {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  status: 'completed' | 'pending';
  incidentId?: string;
  affectedSignals?: string[];
  notifiedUnits?: string[];
};

export type AppNotification = {
  id: string;
  category:
    | 'New emergency'
    | 'Ambulance approaching'
    | 'Traffic congestion'
    | 'Route cleared'
    | 'Police unit assigned'
    | 'Signal update';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  incidentId?: string;
  targetRoute: string;
};

export type CCTVCamera = {
  id: string;
  name: string;
  location: string;
  zone: string;
  status: 'Demo Simulation' | 'Unavailable';
  density: TrafficDensity;
  vehicleCount: number;
  avgSpeedKmh: number;
};

export type TrafficMetricPoint = {
  time: string;
  speedKmh: number;
  densityIndex: number;
  delayMin: number;
};

export type BackendHealthStatus = {
  backendReachable: boolean;
  backendStatusText: string;
  databaseHealthy: boolean;
  databaseDetail: string;
  lastCheckedAt: string;
};

export type SystemSettings = {
  defaultMapLayers: {
    traffic: boolean;
    emergencyRoutes: boolean;
    policeUnits: boolean;
    incidents: boolean;
  };
  alertSound: boolean;
  notifyEmergencyAlerts: boolean;
  notifyRouteCleared: boolean;
  notifyAmbulanceNearing: boolean;
  notifySignalChanges: boolean;
  notifyPoliceUnitUpdates: boolean;
  defaultCameraId: string;
  refreshFrequencySec: 5 | 10 | 30;
};
