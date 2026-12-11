/// <reference types="google.maps" />
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { importLibrary, setOptions } from '@googlemaps/js-api-loader';
import {
  AlertTriangle,
  Crosshair,
  Layers,
  MapPin,
  Minus,
  Navigation,
  Plus,
  RotateCcw,
  Shield,
} from 'lucide-react';
import { ENV_CONFIG } from '../../config/env';
import { BENGALURU_CENTER, BENGALURU_TRAFFIC_SEGMENTS } from '../../data/bengaluruDemoData';
import { useSertos } from '../../context/SertosContext';
import type { EmergencyAlert } from '../../types/sertos';

type LiveTrafficMapProps = {
  heightClass?: string;
  focusedAmbulanceId?: string;
  onSelectAmbulance?: (ambulanceId: string) => void;
};

type MapOverlay = google.maps.Marker | google.maps.Polyline;
type InfoDetail = readonly [label: string, value: string];

const DENSITY_COLORS: Record<'Smooth' | 'Moderate' | 'Heavy', string> = {
  Smooth: '#00D084',
  Moderate: '#F59E0B',
  Heavy: '#EF4444',
};

const DARK_MAP_STYLES: google.maps.MapTypeStyle[] = [
  { elementType: 'geometry', stylers: [{ color: '#17212f' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#a9b8cb' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#111b29' }] },
  { featureType: 'administrative', elementType: 'geometry.stroke', stylers: [{ color: '#34445a' }] },
  { featureType: 'landscape', elementType: 'geometry', stylers: [{ color: '#121d2b' }] },
  { featureType: 'poi', elementType: 'geometry', stylers: [{ color: '#17282e' }] },
  { featureType: 'poi', elementType: 'labels.text.fill', stylers: [{ color: '#8fa7a3' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#2a3d54' }] },
  { featureType: 'road', elementType: 'geometry.stroke', stylers: [{ color: '#111b29' }] },
  { featureType: 'road.highway', elementType: 'geometry', stylers: [{ color: '#38516b' }] },
  { featureType: 'transit', elementType: 'geometry', stylers: [{ color: '#26394b' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#071a2c' }] },
];

let mapsLibraryPromise: Promise<google.maps.MapsLibrary> | null = null;

function loadGoogleMaps(): Promise<google.maps.MapsLibrary> {
  if (!ENV_CONFIG.googleMapsApiKey) {
    return Promise.reject(new Error('Google Maps API key is not configured.'));
  }

  if (!mapsLibraryPromise) {
    setOptions({ key: ENV_CONFIG.googleMapsApiKey, v: 'weekly' });
    mapsLibraryPromise = importLibrary('maps');
  }

  return mapsLibraryPromise;
}

function toLatLng([lat, lng]: [number, number]): google.maps.LatLngLiteral {
  return { lat, lng };
}

function createMarkerIcon(label: string, color: string, size: number): google.maps.Icon {
  const radius = size / 2 - 2;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><rect x="1" y="1" width="${size - 2}" height="${size - 2}" rx="${Math.round(size * 0.3)}" fill="#0A1729" fill-opacity="0.97" stroke="${color}" stroke-width="2"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" font-family="Arial,sans-serif" font-size="${Math.round(size * 0.37)}" font-weight="700" fill="#F1F5F9">${label}</text><circle cx="${size - 4}" cy="4" r="${Math.max(1, radius * 0.08)}" fill="${color}"/></svg>`;
  return {
    url: `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`,
    scaledSize: new google.maps.Size(size, size),
    anchor: new google.maps.Point(size / 2, size / 2),
  };
}

function createAmbulanceIcon(isSelected: boolean): google.maps.Icon {
  const selectionHalo = isSelected
    ? '<ellipse cx="34" cy="24" rx="32" ry="21" fill="#20E39A" fill-opacity="0.12" stroke="#20E39A" stroke-opacity="0.8" stroke-width="1.5"/>'
    : '';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="68" height="48" viewBox="0 0 68 48">${selectionHalo}<ellipse cx="34" cy="41" rx="24" ry="3" fill="#020617" fill-opacity="0.55"/><path d="M10 12h30v24H11a4 4 0 0 1-4-4V16a4 4 0 0 1 3-4Z" fill="#F8FAFC" stroke="#0F172A" stroke-width="2"/><path d="M40 17h9l9 9v6a4 4 0 0 1-4 4H40Z" fill="#F8FAFC" stroke="#0F172A" stroke-width="2" stroke-linejoin="round"/><path d="M43 20h5l6 6H43Z" fill="#60A5FA" stroke="#1E3A5F" stroke-width="1"/><path d="M24 18h5v13h-5zM20 22h13v5H20z" fill="#DC2626"/><path d="M9 16v13" stroke="#DC2626" stroke-width="2.5"/><rect x="20" y="7" width="7" height="5" rx="1" fill="#DC2626"/><rect x="28" y="7" width="7" height="5" rx="1" fill="#2563EB"/><circle cx="18" cy="36" r="4.5" fill="#0F172A" stroke="#CBD5E1" stroke-width="1.5"/><circle cx="48" cy="36" r="4.5" fill="#0F172A" stroke="#CBD5E1" stroke-width="1.5"/></svg>`;
  return {
    url: `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`,
    scaledSize: new google.maps.Size(68, 48),
    anchor: new google.maps.Point(34, 24),
  };
}

function createInfoContent(title: string, details: readonly InfoDetail[]): HTMLElement {
  const root = document.createElement('div');
  root.style.color = '#0A1729';
  root.style.fontFamily = 'Arial, sans-serif';
  root.style.minWidth = '180px';

  const heading = document.createElement('strong');
  heading.textContent = title;
  heading.style.display = 'block';
  heading.style.marginBottom = '6px';
  root.appendChild(heading);

  for (const [label, value] of details) {
    const row = document.createElement('p');
    row.textContent = `${label}: ${value}`;
    row.style.margin = '3px 0';
    root.appendChild(row);
  }

  return root;
}

export const LiveTrafficMap: React.FC<LiveTrafficMapProps> = ({
  heightClass = 'h-[360px] xl:h-[395px]',
  focusedAmbulanceId,
  onSelectAmbulance,
}) => {
  const {
    isDemoMode,
    ambulances,
    alerts,
    policeUnits,
    settings,
    selectedAmbulanceId,
    setSelectedAmbulanceId,
  } = useSertos();

  const mapElementRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<google.maps.Map | null>(null);
  const overlaysRef = useRef<Map<string, MapOverlay>>(new Map());
  const detailInfoWindowRef = useRef<google.maps.InfoWindow | null>(null);
  const selectedInfoWindowRef = useRef<google.maps.InfoWindow | null>(null);
  const [mapReady, setMapReady] = useState(false);
  const [mapLoading, setMapLoading] = useState(true);
  const [mapError, setMapError] = useState<string | null>(null);
  const [showTrafficLayer, setShowTrafficLayer] = useState(settings.defaultMapLayers.traffic);
  const [showEmergencyRoutes, setShowEmergencyRoutes] = useState(
    settings.defaultMapLayers.emergencyRoutes
  );
  const [showPoliceUnits, setShowPoliceUnits] = useState(settings.defaultMapLayers.policeUnits);
  const [showIncidentMarkers, setShowIncidentMarkers] = useState(
    settings.defaultMapLayers.incidents
  );
  const [layerMenuOpen, setLayerMenuOpen] = useState(false);

  const activeAmbulanceId = focusedAmbulanceId || selectedAmbulanceId;
  const activeAmbulance = useMemo(
    () => ambulances.find((ambulance) => ambulance.id === activeAmbulanceId) || ambulances[0],
    [ambulances, activeAmbulanceId]
  );

  const activeAlertMap = useMemo(() => {
    const record: Record<string, EmergencyAlert> = {};
    for (const alert of alerts) {
      record[alert.ambulanceId] = alert;
    }
    return record;
  }, [alerts]);

  useEffect(() => {
    let disposed = false;

    if (!ENV_CONFIG.googleMapsApiKey) {
      setMapLoading(false);
      setMapError('Add VITE_GOOGLE_MAPS_API_KEY to .env.local, then restart the dev server.');
      return;
    }

    loadGoogleMaps()
      .then(({ Map }) => {
        if (disposed || !mapElementRef.current) return;

        const map = new Map(mapElementRef.current, {
          center: toLatLng(BENGALURU_CENTER),
          zoom: 14,
          backgroundColor: '#061326',
          clickableIcons: false,
          disableDefaultUI: true,
          gestureHandling: 'greedy',
          styles: DARK_MAP_STYLES,
        });

        mapRef.current = map;
        detailInfoWindowRef.current = new google.maps.InfoWindow();
        selectedInfoWindowRef.current = new google.maps.InfoWindow({ disableAutoPan: true });
        setMapReady(true);
        setMapLoading(false);
      })
      .catch(() => {
        if (disposed) return;
        console.error('Google Maps JavaScript API failed to load.');
        setMapLoading(false);
        setMapError(
          'Google Maps could not load. Check that Maps JavaScript API and billing are enabled and this key allows localhost.'
        );
      });

    return () => {
      disposed = true;
      for (const overlay of overlaysRef.current.values()) {
        overlay.setMap(null);
      }
      overlaysRef.current.clear();
      detailInfoWindowRef.current?.close();
      selectedInfoWindowRef.current?.close();
      detailInfoWindowRef.current = null;
      selectedInfoWindowRef.current = null;
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;

    const previousOverlays = overlaysRef.current;
    const nextOverlays = new Map<string, MapOverlay>();
    const detailInfoWindow = detailInfoWindowRef.current;

    const addPolyline = (key: string, options: google.maps.PolylineOptions) => {
      const current = previousOverlays.get(key);
      const polyline =
        current instanceof google.maps.Polyline
          ? current
          : new google.maps.Polyline({ ...options, map });
      polyline.setOptions({ ...options, map });
      nextOverlays.set(key, polyline);
    };

    const addMarker = (
      key: string,
      options: google.maps.MarkerOptions,
      details: { title: string; rows: readonly InfoDetail[] },
      onClick?: () => void
    ) => {
      const current = previousOverlays.get(key);
      const marker =
        current instanceof google.maps.Marker
          ? current
          : new google.maps.Marker({ ...options, map });
      marker.setOptions({ ...options, map });
      google.maps.event.clearListeners(marker, 'click');
      marker.addListener('click', () => {
        detailInfoWindow?.setContent(createInfoContent(details.title, details.rows));
        detailInfoWindow?.open({ map, anchor: marker });
        onClick?.();
      });
      nextOverlays.set(key, marker);
      return marker;
    };

    if (showTrafficLayer) {
      for (const segment of BENGALURU_TRAFFIC_SEGMENTS) {
        addPolyline(`traffic:${segment.id}`, {
          path: segment.coords.map(toLatLng),
          strokeColor: DENSITY_COLORS[segment.density],
          strokeOpacity: 0.72,
          strokeWeight: 4,
          clickable: false,
        });
      }
    }

    if (showEmergencyRoutes) {
      for (const ambulance of ambulances.filter((unit) => unit.status !== 'Completed')) {
        const isPrimary = ambulance.id === activeAmbulance?.id;
        const path = ambulance.routeWaypoints.map(toLatLng);
        addPolyline(`route-glow:${ambulance.id}`, {
          path,
          strokeColor: '#24A8FF',
          strokeOpacity: isPrimary ? 0.25 : 0.14,
          strokeWeight: isPrimary ? 10 : 6,
          clickable: false,
        });
        addPolyline(`route:${ambulance.id}`, {
          path,
          strokeColor: '#24A8FF',
          strokeOpacity: isPrimary ? 0.95 : 0.6,
          strokeWeight: isPrimary ? 5 : 3,
          clickable: false,
        });
      }
    }

    for (const ambulance of ambulances) {
      if (ambulance.id !== activeAmbulance?.id && ambulance.status === 'Arrived') continue;
      const linkedAlert = activeAlertMap[ambulance.id];
      addMarker(
        `hospital:${ambulance.id}`,
        {
          position: toLatLng(ambulance.hospitalCoordinates),
          icon: createMarkerIcon('H+', '#EF4444', 34),
          title: ambulance.destinationHospital,
          zIndex: 2,
        },
        {
          title: ambulance.destinationHospital,
          rows: [
            ['Available Beds', `${linkedAlert?.hospitalBedsAvailable ?? 5} Emergency ICU`],
            ['Destination Status', 'Trauma Bay Ready'],
            ['Estimated Arrival', ambulance.etaMinutes === 0 ? 'Arrived' : `${ambulance.etaMinutes} min`],
          ],
        }
      );
    }

    let selectedMarker: google.maps.Marker | null = null;
    for (const ambulance of ambulances) {
      const isSelected = ambulance.id === activeAmbulance?.id;
      const marker = addMarker(
        `ambulance:${ambulance.id}`,
        {
          position: toLatLng(ambulance.currentPosition),
          icon: createAmbulanceIcon(isSelected),
          title: `${ambulance.callSign} • ETA ${ambulance.etaMinutes} min`,
          zIndex: isSelected ? 10 : 5,
        },
        {
          title: ambulance.callSign,
          rows: [
            ['Incident', ambulance.incidentId],
            ['Speed', `${ambulance.speedKmh} km/h`],
            ['ETA', `${ambulance.etaMinutes} min (${ambulance.distanceRemainingKm} km)`],
            ['Status', ambulance.status],
            ['Hospital', ambulance.destinationHospital],
          ],
        },
        () => {
          setSelectedAmbulanceId(ambulance.id);
          onSelectAmbulance?.(ambulance.id);
        }
      );
      if (isSelected) selectedMarker = marker;
    }

    if (showPoliceUnits) {
      for (const unit of policeUnits) {
        addMarker(
          `police:${unit.id}`,
          {
            position: toLatLng(unit.coordinates),
            icon: createMarkerIcon('P', '#24A8FF', 28),
            title: unit.unitCode,
            zIndex: 4,
          },
          {
            title: unit.unitCode,
            rows: [
              ['Officer', unit.officerInCharge],
              ['Status', unit.status],
              ['Zone', unit.zone],
            ],
          }
        );
      }
    }

    if (showIncidentMarkers) {
      for (const alert of alerts.filter((item) => item.status !== 'Resolved')) {
        const color = alert.priority === 'Critical' ? '#EF4444' : '#F59E0B';
        addMarker(
          `incident:${alert.id}`,
          {
            position: toLatLng(alert.coordinates),
            icon: createMarkerIcon('!', color, 26),
            title: `${alert.incidentId} • ${alert.priority}`,
            zIndex: 3,
          },
          {
            title: alert.incidentId,
            rows: [
              ['Incident', alert.type],
              ['Location', alert.location],
              ['Priority', alert.priority],
            ],
          }
        );
      }
    }

    for (const [key, overlay] of previousOverlays) {
      if (!nextOverlays.has(key)) overlay.setMap(null);
    }
    overlaysRef.current = nextOverlays;

    const selectedInfoWindow = selectedInfoWindowRef.current;
    if (selectedMarker && activeAmbulance && selectedInfoWindow) {
      selectedInfoWindow.setContent(
        createInfoContent(activeAmbulance.callSign, [
          ['ETA', `${activeAmbulance.etaMinutes} min`],
          ['Distance', `${activeAmbulance.distanceRemainingKm} km`],
        ])
      );
      selectedInfoWindow.open({ map, anchor: selectedMarker });
    } else {
      selectedInfoWindow?.close();
    }
  }, [
    activeAlertMap,
    activeAmbulance,
    alerts,
    ambulances,
    mapReady,
    onSelectAmbulance,
    policeUnits,
    setSelectedAmbulanceId,
    showEmergencyRoutes,
    showIncidentMarkers,
    showPoliceUnits,
    showTrafficLayer,
  ]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !focusedAmbulanceId || !activeAmbulance) return;
    map.panTo(toLatLng(activeAmbulance.currentPosition));
    map.setZoom(14);
  }, [
    activeAmbulance,
    focusedAmbulanceId,
    mapReady,
  ]);

  const handleZoomIn = () => {
    const map = mapRef.current;
    if (map) map.setZoom((map.getZoom() ?? 14) + 1);
  };
  const handleZoomOut = () => {
    const map = mapRef.current;
    if (map) map.setZoom((map.getZoom() ?? 14) - 1);
  };
  const handleResetView = () => {
    mapRef.current?.panTo(toLatLng(BENGALURU_CENTER));
    mapRef.current?.setZoom(14);
  };
  const handleLocateAmbulance = () => {
    if (activeAmbulance) {
      mapRef.current?.panTo(toLatLng(activeAmbulance.currentPosition));
      mapRef.current?.setZoom(15);
    }
  };

  return (
    <div
      className={`sertos-panel relative overflow-hidden ${heightClass}`}
      aria-label="Live Bengaluru Traffic & Emergency Map"
    >
      <div ref={mapElementRef} className="absolute inset-0 h-full w-full" aria-label="Google Map" />

      {mapLoading && (
        <div className="absolute inset-0 z-[300] flex items-center justify-center bg-[#061326] text-sm text-[#CBD5E1]">
          Loading Google Maps…
        </div>
      )}
      {mapError && (
        <div
          className="absolute inset-0 z-[300] flex items-center justify-center bg-[#061326] p-5 text-center text-sm text-[#FCA5A5]"
          role="alert"
        >
          {mapError}
        </div>
      )}

      {/* Top-Left Status / Route Mode Badge */}
      <div className="pointer-events-none absolute top-3 left-3 z-[400] flex flex-wrap items-center gap-2">
        <div className="pointer-events-auto flex items-center gap-1.5 rounded-lg border border-[#1D3552] bg-[#061326]/90 px-2.5 py-1 text-[11px] font-semibold text-[#F1F5F9] backdrop-blur-sm">
          <MapPin className="h-3.5 w-3.5 text-[#20E39A]" />
          <span>Bengaluru CBD Corridor</span>
        </div>
        {isDemoMode && (
          <span className="rounded-md border border-[#F59E0B]/40 bg-[#061326]/90 px-2 py-1 text-[10px] font-bold tracking-wide text-[#FCD34D]">
            DEMO ROUTE • SIMULATED GPS
          </span>
        )}
      </div>

      {/* Top-Right Layer Toggles */}
      <div className="absolute top-3 right-3 z-[400] flex flex-col items-end gap-2">
        <button
          type="button"
          onClick={() => setLayerMenuOpen((prev) => !prev)}
          aria-expanded={layerMenuOpen}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#1D3552] bg-[#061326]/92 px-2.5 py-1.5 text-xs font-medium text-[#F1F5F9] hover:border-[#24A8FF] backdrop-blur-sm cursor-pointer"
        >
          <Layers className="h-3.5 w-3.5 text-[#24A8FF]" />
          Layers
        </button>

        {layerMenuOpen && (
          <div className="w-52 rounded-xl border border-[#1D3552] bg-[#0A1729]/95 p-2.5 shadow-2xl backdrop-blur-md space-y-1.5 text-xs">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-[#94A3B8] px-1">
              Map Overlays
            </p>
            <button
              type="button"
              onClick={() => setShowTrafficLayer((value) => !value)}
              className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 hover:bg-[#0D1D32] cursor-pointer"
            >
              <span className="flex items-center gap-2 text-[#CBD5E1]">
                <span className="h-2 w-2 rounded-full bg-[#00D084]" />
                Traffic Flow Layer
              </span>
              <span className={showTrafficLayer ? 'text-[#20E39A] font-semibold' : 'text-[#64748B]'}>
                {showTrafficLayer ? 'ON' : 'OFF'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setShowEmergencyRoutes((value) => !value)}
              className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 hover:bg-[#0D1D32] cursor-pointer"
            >
              <span className="flex items-center gap-2 text-[#CBD5E1]">
                <Navigation className="h-3 w-3 text-[#24A8FF]" />
                Emergency Routes
              </span>
              <span
                className={
                  showEmergencyRoutes ? 'text-[#20E39A] font-semibold' : 'text-[#64748B]'
                }
              >
                {showEmergencyRoutes ? 'ON' : 'OFF'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setShowPoliceUnits((value) => !value)}
              className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 hover:bg-[#0D1D32] cursor-pointer"
            >
              <span className="flex items-center gap-2 text-[#CBD5E1]">
                <Shield className="h-3 w-3 text-[#24A8FF]" />
                Police Units
              </span>
              <span className={showPoliceUnits ? 'text-[#20E39A] font-semibold' : 'text-[#64748B]'}>
                {showPoliceUnits ? 'ON' : 'OFF'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setShowIncidentMarkers((value) => !value)}
              className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 hover:bg-[#0D1D32] cursor-pointer"
            >
              <span className="flex items-center gap-2 text-[#CBD5E1]">
                <AlertTriangle className="h-3 w-3 text-[#EF4444]" />
                Incident Markers
              </span>
              <span
                className={
                  showIncidentMarkers ? 'text-[#20E39A] font-semibold' : 'text-[#64748B]'
                }
              >
                {showIncidentMarkers ? 'ON' : 'OFF'}
              </span>
            </button>
          </div>
        )}
      </div>

      {/* Bottom-Left Traffic Flow Legend */}
      <div className="pointer-events-none absolute bottom-3 left-3 z-[400] rounded-xl border border-[#1D3552] bg-[#061326]/92 px-3 py-2.5 backdrop-blur-sm shadow-lg">
        <p className="text-[11px] font-semibold text-[#F1F5F9] mb-1.5">Traffic Flow</p>
        <div className="space-y-1 text-[11px] text-[#CBD5E1]">
          <div className="flex items-center gap-2">
            <span className="h-2 w-4 rounded-xs bg-[#00D084]" />
            <span>Smooth</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="h-2 w-4 rounded-xs bg-[#F59E0B]" />
            <span>Moderate</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="h-2 w-4 rounded-xs bg-[#EF4444]" />
            <span>Heavy</span>
          </div>
        </div>
      </div>

      {/* Bottom-Right Map Controls */}
      <div className="absolute bottom-3 right-3 z-[400] flex flex-col gap-1 rounded-xl border border-[#1D3552] bg-[#061326]/92 p-1 backdrop-blur-sm shadow-lg">
        <button
          type="button"
          onClick={handleZoomIn}
          aria-label="Zoom in map"
          title="Zoom in"
          className="flex h-7 w-7 items-center justify-center rounded-lg text-[#CBD5E1] hover:bg-[#0D1D32] hover:text-white cursor-pointer"
        >
          <Plus className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={handleZoomOut}
          aria-label="Zoom out map"
          title="Zoom out"
          className="flex h-7 w-7 items-center justify-center rounded-lg text-[#CBD5E1] hover:bg-[#0D1D32] hover:text-white cursor-pointer"
        >
          <Minus className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={handleLocateAmbulance}
          aria-label="Locate active ambulance"
          title="Locate active ambulance"
          className="flex h-7 w-7 items-center justify-center rounded-lg text-[#24A8FF] hover:bg-[#0D1D32] cursor-pointer"
        >
          <Crosshair className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={handleResetView}
          aria-label="Reset map view"
          title="Reset map"
          className="flex h-7 w-7 items-center justify-center rounded-lg text-[#94A3B8] hover:bg-[#0D1D32] hover:text-white cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
};
