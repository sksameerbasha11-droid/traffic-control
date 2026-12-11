import React from 'react';

export const BengaluruPoliceEmblem: React.FC<{ className?: string }> = ({
  className = 'w-10 h-10',
}) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-label="Bengaluru Traffic Police Emblem"
  >
    <defs>
      <linearGradient id="btpGold" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FCD34D" />
        <stop offset="50%" stopColor="#F59E0B" />
        <stop offset="100%" stopColor="#B45309" />
      </linearGradient>
      <linearGradient id="btpShield" x1="32" y1="12" x2="32" y2="56" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#1E3A8A" />
        <stop offset="100%" stopColor="#0A1729" />
      </linearGradient>
    </defs>
    {/* Laurel wreath outer */}
    <path
      d="M14 48C8 40 8 24 16 15M50 48C56 40 56 24 48 15"
      stroke="url(#btpGold)"
      strokeWidth="3"
      strokeLinecap="round"
    />
    {/* Crown / Crest top */}
    <path
      d="M24 12L28 6L32 10L36 6L40 12H24Z"
      fill="url(#btpGold)"
    />
    {/* Shield */}
    <path
      d="M18 15H46V32C46 43 32 52 32 52C32 52 18 43 18 32V15Z"
      fill="url(#btpShield)"
      stroke="url(#btpGold)"
      strokeWidth="2.4"
    />
    {/* Crimson diagonal sash */}
    <path d="M20 24L44 38V31L20 17V24Z" fill="#DC2626" opacity="0.88" />
    {/* Center wheel / Ashoka motif */}
    <circle cx="32" cy="31" r="6.5" stroke="#FCD34D" strokeWidth="1.8" fill="#061326" />
    <circle cx="32" cy="31" r="2" fill="#FCD34D" />
    {/* Bottom ribbon */}
    <path
      d="M19 52H45L42 58H22L19 52Z"
      fill="url(#btpGold)"
    />
  </svg>
);

export const SertosLogo: React.FC<{ compact?: boolean }> = ({ compact = false }) => (
  <div className="flex items-center gap-2.5 select-none">
    <svg
      viewBox="0 0 44 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={compact ? 'w-8 h-7 shrink-0' : 'w-10 h-8 shrink-0'}
      aria-hidden="true"
    >
      <path
        d="M2 20H11L15 8L20 31L26 13L30 20H42"
        stroke="#20E39A"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="40" cy="20" r="2.2" fill="#20E39A" />
    </svg>
    <div className="leading-none">
      <div className="flex items-center tracking-wider font-extrabold text-white text-xl">
        <span>SERT</span>
        <span className="relative inline-flex items-center justify-center mx-[1px] w-5 h-5 rounded-full border-[2.6px] border-[#20E39A] text-[#20E39A]">
          <span className="text-[11px] font-black leading-none">+</span>
        </span>
        <span>S</span>
      </div>
      {!compact && (
        <p className="text-[10px] text-[#94A3B8] font-medium tracking-tight mt-0.5">
          Smart Emergency Response &amp; Traffic Optimization System
        </p>
      )}
    </div>
  </div>
);

export const VidhanaSoudhaIllustration: React.FC = () => (
  <div className="relative overflow-hidden rounded-xl border border-[#1D3552]/80 bg-gradient-to-b from-[#081A33] via-[#0B2240] to-[#061326] p-3 text-center">
    <svg
      viewBox="0 0 220 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-20 mx-auto"
      aria-label="Vidhana Soudha Bengaluru Illustration"
    >
      <defs>
        <radialGradient id="vsGlow" cx="50%" cy="65%" r="55%">
          <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#061326" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x="0" y="0" width="220" height="96" fill="url(#vsGlow)" />
      {/* Base steps */}
      <rect x="14" y="80" width="192" height="6" rx="1" fill="#D97706" opacity="0.7" />
      <rect x="22" y="74" width="176" height="6" rx="1" fill="#F59E0B" opacity="0.85" />
      {/* Left & Right Wings */}
      <rect x="24" y="50" width="54" height="24" fill="#FBBF24" opacity="0.85" />
      <rect x="142" y="50" width="54" height="24" fill="#FBBF24" opacity="0.85" />
      {/* Side Domes */}
      <path d="M35 50C35 42 47 42 47 50Z" fill="#FDE68A" />
      <path d="M173 50C173 42 185 42 185 50Z" fill="#FDE68A" />
      {/* Central Facade */}
      <rect x="78" y="42" width="64" height="32" fill="#FCD34D" />
      {/* Pillars */}
      {[84, 92, 100, 108, 116, 124, 132].map((x) => (
        <rect key={x} x={x} y="48" width="3" height="24" fill="#78350F" opacity="0.55" />
      ))}
      {/* Grand Central Dome */}
      <rect x="94" y="32" width="32" height="10" fill="#FBBF24" />
      <path d="M92 32C92 16 128 16 128 32Z" fill="#FDE68A" />
      <rect x="108.5" y="10" width="3" height="8" fill="#FEF3C7" />
      {/* Windows */}
      {[30, 42, 54, 66, 148, 160, 172, 184].map((x) => (
        <rect key={x} x={x} y="56" width="5" height="9" rx="1" fill="#451A03" opacity="0.65" />
      ))}
      {/* Foreground trees */}
      <circle cx="16" cy="78" r="9" fill="#065F46" opacity="0.85" />
      <circle cx="204" cy="78" r="9" fill="#065F46" opacity="0.85" />
    </svg>
    <p className="mt-1 text-[13px] font-semibold italic tracking-wide text-[#F1F5F9]">
      Safer Bengaluru
    </p>
    <p className="text-[12px] font-medium italic text-[#20E39A]">Together</p>
  </div>
);
