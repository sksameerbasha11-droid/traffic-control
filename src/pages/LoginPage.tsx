import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Radio,
  Server,
  ShieldCheck,
  User,
} from 'lucide-react';
import { ENV_CONFIG } from '../config/env';
import { useAuth } from '../context/AuthContext';
import { useSertos } from '../context/SertosContext';
import type { AuthMode } from '../types/sertos';
import { BengaluruPoliceEmblem, SertosLogo } from '../components/common/BrandAssets';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login, logoutNotice, clearLogoutNotice } = useAuth();
  const { backendHealth, checkBackendHealthNow } = useSertos();

  const [authMode, setAuthMode] = useState<AuthMode>(
    ENV_CONFIG.enableDemoMode ? 'demo' : 'backend_jwt'
  );
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [forgotOpen, setForgotOpen] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (isSubmitting) return;

    clearLogoutNotice();
    setErrorMessage(null);

    if (!identifier.trim()) {
      setErrorMessage('Please enter your Email or Officer ID.');
      return;
    }
    if (!password) {
      setErrorMessage('Please enter your password.');
      return;
    }

    setIsSubmitting(true);
    try {
      await login({
        identifier,
        password,
        rememberMe,
        mode: authMode,
      });
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to authenticate.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const fillDemoCredentials = () => {
    setAuthMode('demo');
    setIdentifier(ENV_CONFIG.demoCredentials.officerId);
    setPassword(ENV_CONFIG.demoCredentials.password);
    setErrorMessage(null);
  };

  return (
    <div className="min-h-screen bg-[#020B18] text-[#F1F5F9] flex flex-col justify-between p-4 sm:p-6 lg:p-10">
      <div className="mx-auto my-auto w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Section: SERTOS + Bengaluru Traffic Police Branding */}
        <section className="lg:col-span-6 sertOS-brand sertos-panel p-6 sm:p-8 flex flex-col justify-between relative overflow-hidden">
          <div className="relative z-10 space-y-6">
            <div className="flex items-center gap-3.5">
              <BengaluruPoliceEmblem className="w-12 h-12 shrink-0" />
              <div>
                <p className="text-xs font-extrabold tracking-[0.18em] text-[#FCD34D] uppercase">
                  Bengaluru Traffic Police
                </p>
                <p className="text-[11px] text-[#94A3B8]">
                  Emergency Green Corridor Operations Portal
                </p>
              </div>
            </div>

            <div className="border-t border-[#1D3552] pt-5">
              <SertosLogo />
            </div>

            <div className="space-y-2.5">
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
                Protecting Bengaluru. Clearing the Way.
              </h1>
              <p className="text-sm text-[#94A3B8] leading-relaxed">
                Real-time coordination portal connecting ambulances, traffic signal corridors,
                patrol units, and hospital trauma centers across Bengaluru.
              </p>
            </div>
          </div>

          {/* Subtle Bengaluru Emergency Network SVG Visual */}
          <div className="relative z-10 mt-6 rounded-xl border border-[#1D3552] bg-[#061326]/90 p-4">
            <div className="flex items-center justify-between text-[11px] text-[#94A3B8] mb-2">
              <span className="inline-flex items-center gap-1.5 font-medium text-[#CBD5E1]">
                <Radio className="h-3.5 w-3.5 text-[#20E39A]" />
                CBD Emergency Corridor Network
              </span>
              <span className="font-mono-tabular text-[#24A8FF]">52 Monitored Junctions</span>
            </div>
            <svg viewBox="0 0 360 110" className="w-full h-24" aria-hidden="true">
              <path
                d="M20 82 L90 60 L175 68 L255 34 L338 24"
                stroke="#24A8FF"
                strokeWidth="3"
                fill="none"
                strokeLinecap="round"
              />
              <path
                d="M40 28 L120 42 L175 68 L235 88 L330 78"
                stroke="#1D3552"
                strokeWidth="2"
                fill="none"
              />
              <path
                d="M90 60 L132 18 L220 20 L255 34"
                stroke="#00D084"
                strokeWidth="1.5"
                strokeDasharray="4 4"
                fill="none"
              />
              {[
                [20, 82, '#20E39A'],
                [90, 60, '#24A8FF'],
                [175, 68, '#20E39A'],
                [255, 34, '#F59E0B'],
                [338, 24, '#EF4444'],
              ].map(([cx, cy, fill], i) => (
                <g key={i}>
                  <circle cx={Number(cx)} cy={Number(cy)} r="7" fill={String(fill)} opacity="0.2" />
                  <circle cx={Number(cx)} cy={Number(cy)} r="3.5" fill={String(fill)} />
                </g>
              ))}
            </svg>
          </div>
        </section>

        {/* Right Section: Officer Login Form */}
        <section className="lg:col-span-6 sertos-panel p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-xl font-bold text-[#F1F5F9]">Officer Control Sign In</h2>
                <p className="text-xs text-[#94A3B8] mt-0.5">
                  Authenticate to access live traffic &amp; ambulance operations
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#00D084]/40 bg-[#00D084]/10 px-2.5 py-1 text-[11px] font-semibold text-[#20E39A]">
                <Lock className="h-3 w-3" />
                Secure Portal
              </span>
            </div>

            {/* Logout confirmation notice */}
            {logoutNotice && (
              <div className="mt-4 flex items-center gap-2 rounded-lg border border-[#00D084]/40 bg-[#00D084]/10 px-3 py-2 text-xs text-[#20E39A]">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{logoutNotice}</span>
              </div>
            )}

            {/* Auth Mode Switcher: Demo Mode vs Backend JWT */}
            <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl border border-[#1D3552] bg-[#061326] p-1">
              {ENV_CONFIG.enableDemoMode && (
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('demo');
                    setErrorMessage(null);
                  }}
                  className={`rounded-lg py-2 text-xs font-semibold transition-colors cursor-pointer ${
                    authMode === 'demo'
                      ? 'bg-[#0D1D32] text-[#20E39A] border border-[#00D084]/40'
                      : 'text-[#94A3B8] hover:text-white'
                  }`}
                >
                  DEMO MODE
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setAuthMode('backend_jwt');
                  setErrorMessage(null);
                  void checkBackendHealthNow();
                }}
                className={`rounded-lg py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  authMode === 'backend_jwt'
                    ? 'bg-[#0D1D32] text-[#24A8FF] border border-[#24A8FF]/40'
                    : 'text-[#94A3B8] hover:text-white'
                }`}
              >
                Backend JWT Login
              </button>
            </div>

            {/* Backend Connection Status Banner */}
            <div className="mt-3 rounded-lg border border-[#1D3552] bg-[#061326] px-3 py-2 text-[11px] flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <Server
                  className={`h-3.5 w-3.5 shrink-0 ${
                    backendHealth.databaseHealthy
                      ? 'text-[#20E39A]'
                      : backendHealth.backendReachable
                      ? 'text-[#F59E0B]'
                      : 'text-[#EF4444]'
                  }`}
                />
                <span className="text-[#CBD5E1] truncate">
                  {backendHealth.databaseHealthy
                    ? 'SERTOS Django API & Database Online'
                    : backendHealth.backendReachable
                    ? 'SERTOS API Reachable — Database Offline (Use Demo Mode)'
                    : 'SERTOS Backend Checking / Offline'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => void checkBackendHealthNow()}
                className="text-[#24A8FF] hover:underline shrink-0 font-medium cursor-pointer"
              >
                Re-check
              </button>
            </div>

            {/* Demo Credentials Banner (ONLY shown when DEMO MODE is selected/enabled) */}
            {ENV_CONFIG.enableDemoMode && authMode === 'demo' && (
              <div className="mt-3 rounded-xl border border-[#F59E0B]/35 bg-[#F59E0B]/10 p-3 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-[#FCD34D] tracking-wide">
                    DEMO MODE ACTIVE (Simulated Operations)
                  </span>
                  <button
                    type="button"
                    onClick={fillDemoCredentials}
                    className="rounded-md bg-[#F59E0B] px-2.5 py-1 text-[11px] font-bold text-[#020B18] hover:bg-[#FBBF24] cursor-pointer"
                  >
                    Fill Demo Credentials
                  </button>
                </div>
                <p className="mt-1.5 text-[11px] text-[#E2E8F0]">
                  Officer ID:{' '}
                  <code className="font-mono-tabular text-[#FCD34D]">
                    {ENV_CONFIG.demoCredentials.officerId}
                  </code>{' '}
                  • Password:{' '}
                  <code className="font-mono-tabular text-[#FCD34D]">
                    {ENV_CONFIG.demoCredentials.password}
                  </code>
                </p>
                <p className="mt-1 text-[10px] text-[#CBD5E1]/80">
                  Demo login simulates an authorized Bengaluru Traffic Inspector session and does
                  not represent real production authentication.
                </p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-4 space-y-4" noValidate>
              <div>
                <label
                  htmlFor="officer-id-input"
                  className="block text-xs font-medium text-[#CBD5E1] mb-1.5"
                >
                  {authMode === 'backend_jwt'
                    ? 'Username or Officer ID'
                    : 'Email or Officer ID'}
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#64748B]" />
                  <input
                    id="officer-id-input"
                    type="text"
                    autoComplete="username"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder={
                      authMode === 'demo'
                        ? ENV_CONFIG.demoCredentials.officerId
                        : 'Enter SERTOS username'
                    }
                    className="w-full rounded-lg border border-[#1D3552] bg-[#061326] py-2.5 pl-9 pr-3 text-sm text-[#F1F5F9] placeholder-[#64748B] focus:border-[#24A8FF] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="password-input"
                  className="block text-xs font-medium text-[#CBD5E1] mb-1.5"
                >
                  Password
                </label>
                <div className="relative">
                  <KeyRound className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#64748B]" />
                  <input
                    id="password-input"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter officer password"
                    className="w-full rounded-lg border border-[#1D3552] bg-[#061326] py-2.5 pl-9 pr-10 text-sm text-[#F1F5F9] placeholder-[#64748B] focus:border-[#24A8FF] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[#94A3B8] hover:text-white cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs">
                <label className="inline-flex items-center gap-2 text-[#CBD5E1] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-3.5 w-3.5 rounded border-[#1D3552] bg-[#061326] accent-[#00D084]"
                  />
                  Remember me on this console
                </label>
                <button
                  type="button"
                  onClick={() => setForgotOpen((prev) => !prev)}
                  className="font-medium text-[#24A8FF] hover:underline cursor-pointer"
                >
                  Forgot password?
                </button>
              </div>

              {forgotOpen && (
                <div className="rounded-lg border border-[#1D3552] bg-[#061326] p-3 text-[11px] text-[#CBD5E1]">
                  Password resets for BTP Control Officers are handled by the Bengaluru Traffic
                  Command IT Desk. In Demo Mode, use{' '}
                  <button
                    type="button"
                    onClick={fillDemoCredentials}
                    className="text-[#20E39A] underline font-semibold cursor-pointer"
                  >
                    Fill Demo Credentials
                  </button>{' '}
                  above.
                </div>
              )}

              {errorMessage && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-lg border border-[#EF4444]/40 bg-[#EF4444]/10 px-3 py-2.5 text-xs text-[#FCA5A5]"
                >
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-[#EF4444]" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full flex items-center justify-center gap-2 rounded-lg bg-[#00D084] hover:bg-[#20E39A] disabled:opacity-60 py-2.5 px-4 text-sm font-bold text-[#020B18] transition-colors cursor-pointer disabled:cursor-wait"
              >
                {isSubmitting ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#020B18] border-t-transparent" />
                    Authenticating Session...
                  </>
                ) : (
                  <>
                    <ShieldCheck className="h-4 w-4" />
                    {authMode === 'demo'
                      ? 'Sign In to Control Dashboard (Demo)'
                      : 'Sign In via SERTOS JWT'}
                  </>
                )}
              </button>
            </form>
          </div>

          <div className="mt-5 pt-3 border-t border-[#1D3552] flex items-center justify-between text-[11px] text-[#64748B]">
            <span>Encrypted Session • RBAC Protected</span>
            <span className="font-mono-tabular">v2.0 Control</span>
          </div>
        </section>
      </div>

      <footer className="mt-6 text-center text-xs text-[#64748B]">
        <p className="font-semibold text-[#94A3B8]">Authorized Personnel Only</p>
        <p className="mt-0.5">Bengaluru Traffic Police Emergency Control</p>
      </footer>
    </div>
  );
};
