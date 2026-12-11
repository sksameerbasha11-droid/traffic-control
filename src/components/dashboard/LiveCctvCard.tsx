import React, { useEffect, useState } from 'react';
import {
  Camera,
  Maximize2,
  Pause,
  Play,
  RefreshCw,
  SkipForward,
  X,
} from 'lucide-react';
import { CCTV_CAMERAS } from '../../data/bengaluruDemoData';
import { useSertos } from '../../context/SertosContext';
import type { CCTVCamera } from '../../types/sertos';

const CctvCanvasFrame: React.FC<{
  camera: CCTVCamera;
  playing: boolean;
  tick: number;
  timestamp: string;
}> = ({ camera, playing, tick, timestamp }) => {
  const carOffsetA = playing ? (tick * 14) % 280 : 60;
  const carOffsetB = playing ? (tick * 9 + 110) % 280 : 140;
  const busOffset = playing ? (tick * 6 + 30) % 280 : 180;

  return (
    <div className="relative h-full w-full overflow-hidden rounded-lg border border-[#1D3552] bg-[#040F1F]">
      <svg
        viewBox="0 0 320 155"
        className="h-full w-full object-cover"
        aria-label={`Demo CCTV traffic simulation for ${camera.location}`}
      >
        <defs>
          <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1E293B" />
            <stop offset="100%" stopColor="#0F172A" />
          </linearGradient>
          <linearGradient id="roadGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1E293B" />
            <stop offset="100%" stopColor="#0B1320" />
          </linearGradient>
        </defs>
        {/* Horizon & buildings */}
        <rect width="320" height="58" fill="url(#skyGrad)" />
        <rect x="8" y="20" width="28" height="38" fill="#17253B" />
        <rect x="42" y="12" width="34" height="46" fill="#1B2B44" />
        <rect x="242" y="16" width="32" height="42" fill="#17253B" />
        <rect x="280" y="22" width="30" height="36" fill="#1B2B44" />

        {/* Perspective Bengaluru avenue road */}
        <polygon points="105,58 215,58 320,155 0,155" fill="url(#roadGrad)" />
        {/* Side foliage */}
        <polygon points="0,58 105,58 0,155" fill="#064E3B" opacity="0.7" />
        <polygon points="215,58 320,58 320,155" fill="#064E3B" opacity="0.7" />
        {/* Lane dividers */}
        <line
          x1="160"
          y1="60"
          x2="160"
          y2="155"
          stroke="#94A3B8"
          strokeWidth="1.5"
          strokeDasharray="6 6"
          opacity="0.7"
        />
        <line
          x1="132"
          y1="60"
          x2="80"
          y2="155"
          stroke="#64748B"
          strokeWidth="1"
          strokeDasharray="5 7"
          opacity="0.6"
        />
        <line
          x1="188"
          y1="60"
          x2="240"
          y2="155"
          stroke="#64748B"
          strokeWidth="1"
          strokeDasharray="5 7"
          opacity="0.6"
        />

        {/* Animated Demo Vehicles */}
        <g transform={`translate(0, ${Math.min(72, carOffsetA * 0.25)})`}>
          <rect x="115" y="68" width="16" height="10" rx="2" fill="#E2E8F0" />
          <circle cx="118" cy="78" r="1.5" fill="#24A8FF" />
          <circle cx="128" cy="78" r="1.5" fill="#24A8FF" />
        </g>
        <g transform={`translate(0, ${Math.min(68, carOffsetB * 0.24)})`}>
          <rect x="180" y="72" width="17" height="10" rx="2" fill="#94A3B8" />
          <circle cx="183" cy="82" r="1.5" fill="#EF4444" />
          <circle cx="194" cy="82" r="1.5" fill="#EF4444" />
        </g>
        {/* BMTC style red/blue bus */}
        <g transform={`translate(0, ${Math.min(54, busOffset * 0.19)})`}>
          <rect x="206" y="76" width="24" height="16" rx="2.5" fill="#EA580C" />
          <rect x="209" y="79" width="18" height="6" rx="1" fill="#0F172A" />
        </g>
      </svg>

      {/* Camera OSD Overlay */}
      <div className="absolute top-2 left-2 right-2 flex items-center justify-between gap-1 text-[10px]">
        <span className="rounded bg-black/75 px-1.5 py-0.5 font-mono-tabular font-semibold text-[#F1F5F9]">
          {camera.id} • {camera.name}
        </span>
        <span className="rounded bg-[#F59E0B]/90 px-1.5 py-0.5 font-bold text-[#020B18]">
          DEMO FEED
        </span>
      </div>

      <div className="absolute bottom-1.5 left-2 right-2 flex items-center justify-between text-[10px] font-mono-tabular text-[#CBD5E1]">
        <span className="rounded bg-black/70 px-1.5 py-0.5">{timestamp} IST</span>
        <span className="rounded bg-black/70 px-1.5 py-0.5 text-[#20E39A]">
          {camera.avgSpeedKmh} km/h • {camera.density}
        </span>
      </div>
    </div>
  );
};

export const LiveCctvCard: React.FC = () => {
  const { settings, pushToast } = useSertos();
  const [selectedIndex, setSelectedIndex] = useState(() => {
    const idx = CCTV_CAMERAS.findIndex((c) => c.id === settings.defaultCameraId);
    return idx >= 0 ? idx : 0;
  });
  const [playing, setPlaying] = useState(true);
  const [tick, setTick] = useState(0);
  const [fullscreenOpen, setFullscreenOpen] = useState(false);
  const [timestamp, setTimestamp] = useState(() =>
    new Date().toLocaleTimeString('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour12: false,
    })
  );

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setTick((t) => t + 1);
      setTimestamp(
        new Date().toLocaleTimeString('en-IN', {
          timeZone: 'Asia/Kolkata',
          hour12: false,
        })
      );
    }, 1000);
    return () => window.clearInterval(timer);
  }, [playing]);

  const activeCamera = CCTV_CAMERAS[selectedIndex] || CCTV_CAMERAS[0];

  const handleNextCamera = () => {
    setSelectedIndex((prev) => (prev + 1) % CCTV_CAMERAS.length);
  };

  const handleRefreshFeed = () => {
    setTick((t) => t + 1);
    setTimestamp(
      new Date().toLocaleTimeString('en-IN', {
        timeZone: 'Asia/Kolkata',
        hour12: false,
      })
    );
    pushToast({
      title: `Refreshed ${activeCamera.id} demo stream`,
      variant: 'info',
    });
  };

  return (
    <>
      <section className="sertos-panel p-3.5 flex flex-col justify-between" aria-label="Live CCTV Feed">
        <div className="flex items-center justify-between gap-2 pb-2">
          <div className="flex items-center gap-2 min-w-0">
            <Camera className="h-4 w-4 text-[#CBD5E1] shrink-0" />
            <h2 className="text-[15px] font-semibold text-[#F1F5F9] truncate">
              Live CCTV Feed
            </h2>
          </div>
          <span className="rounded bg-[#F59E0B]/20 border border-[#F59E0B]/40 px-2 py-0.5 text-[10px] font-bold text-[#FCD34D]">
            DEMO
          </span>
        </div>

        {/* Camera selector */}
        <div className="mb-2 flex items-center justify-between gap-2">
          <select
            aria-label="Select CCTV camera location"
            value={activeCamera.id}
            onChange={(e) => {
              const idx = CCTV_CAMERAS.findIndex((c) => c.id === e.target.value);
              if (idx >= 0) setSelectedIndex(idx);
            }}
            className="w-full rounded-lg border border-[#1D3552] bg-[#061326] px-2 py-1 text-[11px] text-[#E2E8F0] focus:border-[#24A8FF] focus:outline-none cursor-pointer"
          >
            {CCTV_CAMERAS.map((cam) => (
              <option key={cam.id} value={cam.id}>
                {cam.id} — {cam.location}
              </option>
            ))}
          </select>
        </div>

        {/* Video/Simulation Viewport */}
        <div className="h-[132px] w-full">
          <CctvCanvasFrame
            camera={activeCamera}
            playing={playing}
            tick={tick}
            timestamp={timestamp}
          />
        </div>

        {/* Controls row */}
        <div className="mt-2.5 flex items-center justify-between gap-1.5 text-[11px]">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? 'Pause CCTV stream' : 'Play CCTV stream'}
              className="rounded-md border border-[#1D3552] bg-[#0D1D32] p-1.5 text-[#CBD5E1] hover:text-white cursor-pointer"
            >
              {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            </button>
            <button
              type="button"
              onClick={handleNextCamera}
              aria-label="Switch to next camera"
              title="Switch camera"
              className="rounded-md border border-[#1D3552] bg-[#0D1D32] p-1.5 text-[#CBD5E1] hover:text-white cursor-pointer"
            >
              <SkipForward className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={handleRefreshFeed}
              aria-label="Refresh CCTV camera"
              title="Refresh camera"
              className="rounded-md border border-[#1D3552] bg-[#0D1D32] p-1.5 text-[#CBD5E1] hover:text-white cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
            </button>
          </div>

          <span className="text-[10px] text-[#94A3B8] truncate">
            {playing ? 'Demo Active' : 'Paused'}
          </span>

          <button
            type="button"
            onClick={() => setFullscreenOpen(true)}
            aria-label="Open fullscreen CCTV modal"
            className="inline-flex items-center gap-1 rounded-md border border-[#1D3552] bg-[#0D1D32] px-2 py-1 text-[10px] font-semibold text-[#24A8FF] hover:border-[#24A8FF] cursor-pointer"
          >
            <Maximize2 className="h-3 w-3" />
            Expand
          </button>
        </div>
      </section>

      {fullscreenOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="sertos-panel w-full max-w-3xl p-4">
            <div className="flex items-center justify-between border-b border-[#1D3552] pb-2.5 mb-3">
              <div>
                <h3 className="text-sm font-bold text-[#F1F5F9]">
                  {activeCamera.id} — {activeCamera.location}
                </h3>
                <p className="text-[11px] text-[#FCD34D]">
                  Demo Simulation Feed (No live city CCTV stream connected)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setFullscreenOpen(false)}
                aria-label="Close fullscreen CCTV"
                className="rounded p-1 text-[#94A3B8] hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="h-80 w-full">
              <CctvCanvasFrame
                camera={activeCamera}
                playing={playing}
                tick={tick}
                timestamp={timestamp}
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
};
