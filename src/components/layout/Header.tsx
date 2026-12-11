import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  ChevronDown,
  LogOut,
  Menu,
  RefreshCw,
  Settings,
  Shield,
  UserCheck,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSertos } from '../../context/SertosContext';
import { BengaluruPoliceEmblem, SertosLogo } from '../common/BrandAssets';
import { ConfirmDialog } from '../common/ConfirmDialog';

type HeaderProps = {
  onOpenMobileMenu: () => void;
  onOpenNotifications: () => void;
};

const ROUTE_META: Record<string, { title: string; breadcrumb: string }> = {
  '/dashboard': { title: 'Dashboard', breadcrumb: 'Control Center / Live Operations' },
  '/traffic-control': { title: 'Traffic Control', breadcrumb: 'Signals & Corridor Grid' },
  '/emergency-alerts': { title: 'Emergency Alerts', breadcrumb: 'Incident Dispatch Queue' },
  '/ambulance-tracking': { title: 'Ambulance Tracking', breadcrumb: 'Fleet Telemetry & Routes' },
  '/reports': { title: 'Reports', breadcrumb: 'Analytics & CSV Export' },
  '/settings': { title: 'Settings', breadcrumb: 'Officer Profile & System Status' },
};

export const Header: React.FC<HeaderProps> = ({
  onOpenMobileMenu,
  onOpenNotifications,
}) => {
  const { session, logout } = useAuth();
  const {
    isDemoMode,
    backendHealth,
    unreadNotificationCount,
    isRefreshing,
    refreshData,
    checkBackendHealthNow,
  } = useSertos();
  const location = useLocation();
  const navigate = useNavigate();

  const [clock, setClock] = useState(() =>
    new Date().toLocaleTimeString('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    })
  );
  const [profileOpen, setProfileOpen] = useState(false);
  const [statusPopoverOpen, setStatusPopoverOpen] = useState(false);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);

  const profileRef = useRef<HTMLDivElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setClock(
        new Date().toLocaleTimeString('en-IN', {
          timeZone: 'Asia/Kolkata',
          hour12: false,
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        })
      );
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setProfileOpen(false);
      }
      if (statusRef.current && !statusRef.current.contains(event.target as Node)) {
        setStatusPopoverOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const routeInfo = ROUTE_META[location.pathname] || {
    title: 'Control Center',
    breadcrumb: 'SERTOS',
  };

  const handleConfirmLogout = async () => {
    setLogoutConfirmOpen(false);
    setProfileOpen(false);
    await logout('Logged out successfully');
    navigate('/login', { replace: true });
  };

  const isLiveVerified = !isDemoMode && backendHealth.databaseHealthy;

  return (
    <>
      <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between border-b border-[#1D3552] bg-[#061326]/95 px-3 sm:px-5 backdrop-blur-md">
        {/* Left Branding + Page Title */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="inline-flex lg:hidden items-center justify-center rounded-lg border border-[#1D3552] bg-[#0D1D32] p-2 text-[#CBD5E1] hover:text-white cursor-pointer"
          >
            <Menu className="h-4 w-4" />
          </button>

          <Link
            to="/dashboard"
            className="flex items-center gap-2.5 shrink-0 focus:outline-none"
          >
            <BengaluruPoliceEmblem className="w-9 h-9 sm:w-10 sm:h-10 shrink-0" />
            <div className="hidden sm:block leading-tight">
              <div className="text-[12px] font-extrabold tracking-wider text-[#F1F5F9] uppercase">
                Bengaluru
              </div>
              <div className="text-[11px] font-bold tracking-wider text-[#CBD5E1] uppercase">
                Traffic Police
              </div>
            </div>
          </Link>

          <div className="hidden md:block h-8 w-px bg-[#1D3552] mx-1" />

          <div className="hidden md:block">
            <SertosLogo />
          </div>

          <div className="hidden xl:flex items-center gap-2 ml-3 pl-3 border-l border-[#1D3552]">
            <span className="text-xs font-semibold text-[#F1F5F9]">{routeInfo.title}</span>
            <span className="text-[11px] text-[#64748B]">• {routeInfo.breadcrumb}</span>
          </div>
        </div>

        {/* Right Controls: Live/Demo Clock + Status + Refresh + Bell + Officer Profile */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          {/* System Status + IST Clock Pill */}
          <div className="relative" ref={statusRef}>
            <button
              type="button"
              onClick={() => {
                setStatusPopoverOpen((prev) => !prev);
                void checkBackendHealthNow();
              }}
              aria-label="Toggle system status details"
              className="flex items-center gap-2 rounded-lg border border-[#1D3552] bg-[#0A1729] px-2.5 sm:px-3 py-1.5 text-xs hover:border-[#2B4C73] transition-colors cursor-pointer"
            >
              <span
                className={`h-2.5 w-2.5 rounded-full ${
                  isLiveVerified
                    ? 'bg-[#20E39A] live-dot'
                    : isDemoMode
                    ? 'bg-[#20E39A] live-dot'
                    : 'bg-[#F59E0B]'
                }`}
              />
              <span className="font-semibold text-[#F1F5F9]">
                {isLiveVerified ? 'Live' : 'Demo Mode'}
              </span>
              <span className="text-[#475569]">•</span>
              <span className="font-mono-tabular font-semibold text-[#F1F5F9]">{clock}</span>
            </button>

            {statusPopoverOpen && (
              <div className="absolute right-0 mt-2 w-72 rounded-xl border border-[#1D3552] bg-[#0A1729] p-3.5 shadow-2xl z-40">
                <div className="flex items-center justify-between border-b border-[#1D3552] pb-2">
                  <span className="text-xs font-semibold text-[#F1F5F9]">
                    System Telemetry Status
                  </span>
                  <span className="text-[10px] font-mono-tabular text-[#94A3B8]">
                    IST {clock}
                  </span>
                </div>
                <div className="mt-2.5 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-[#94A3B8]">System UI</span>
                    <span className="inline-flex items-center gap-1 text-[#20E39A] font-medium">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#20E39A]" />
                      System Online
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#94A3B8]">Operation Mode</span>
                    <span
                      className={`font-semibold ${
                        isLiveVerified ? 'text-[#20E39A]' : 'text-[#F59E0B]'
                      }`}
                    >
                      {isLiveVerified ? 'Backend Connected' : 'Demo Simulation'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#94A3B8]">SERTOS Backend</span>
                    <span className="inline-flex items-center gap-1 text-[#CBD5E1]">
                      {backendHealth.backendReachable ? (
                        <Wifi className="h-3 w-3 text-[#20E39A]" />
                      ) : (
                        <WifiOff className="h-3 w-3 text-[#EF4444]" />
                      )}
                      {backendHealth.backendReachable
                        ? backendHealth.databaseHealthy
                          ? 'Healthy'
                          : 'DB Offline'
                        : 'Unreachable'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#94A3B8]">GPS Feed</span>
                    <span className="text-[#F59E0B] font-medium">
                      {isLiveVerified ? 'Live GPS' : 'Simulated Route'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#94A3B8]">Signal Network</span>
                    <span className="text-[#F59E0B] font-medium">Simulated Hardware</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Refresh button */}
          <button
            type="button"
            onClick={() => void refreshData()}
            disabled={isRefreshing}
            aria-label="Refresh dashboard telemetry"
            title="Refresh data"
            className="hidden sm:inline-flex items-center justify-center rounded-lg border border-[#1D3552] bg-[#0A1729] p-2 text-[#94A3B8] hover:border-[#2B4C73] hover:text-white disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin text-[#20E39A]' : ''}`} />
          </button>

          {/* Notification Bell */}
          <button
            type="button"
            onClick={onOpenNotifications}
            aria-label="Open Notification Center"
            className="relative inline-flex items-center justify-center rounded-lg border border-[#1D3552] bg-[#0A1729] p-2 text-[#CBD5E1] hover:border-[#2B4C73] hover:text-white cursor-pointer"
          >
            <Bell className="h-4 w-4" />
            {unreadNotificationCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#EF4444] px-1 text-[10px] font-bold text-white">
                {unreadNotificationCount}
              </span>
            )}
          </button>

          {/* Officer Profile Dropdown */}
          <div className="relative" ref={profileRef}>
            <button
              type="button"
              onClick={() => setProfileOpen((prev) => !prev)}
              aria-expanded={profileOpen}
              aria-label="Officer profile menu"
              className="flex items-center gap-2 rounded-lg border border-[#1D3552] bg-[#0A1729] px-2.5 py-1.5 text-xs hover:border-[#2B4C73] transition-colors cursor-pointer"
            >
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#1E3A8A] border border-[#F59E0B]/60 text-[#FCD34D]">
                <Shield className="h-3.5 w-3.5" />
              </div>
              <span className="hidden sm:inline font-medium text-[#F1F5F9] max-w-[130px] truncate">
                {session?.officer.role.replace(' (Demo)', '') || 'Traffic Inspector'}
              </span>
              <ChevronDown className="h-3.5 w-3.5 text-[#94A3B8]" />
            </button>

            {profileOpen && (
              <div className="absolute right-0 mt-2 w-72 rounded-xl border border-[#1D3552] bg-[#0A1729] p-3 shadow-2xl z-40">
                <div className="border-b border-[#1D3552] pb-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0D1D32] border border-[#1D3552] text-[#20E39A]">
                        <UserCheck className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#F1F5F9] truncate">
                          {session?.officer.name}
                        </p>
                        <p className="text-[11px] text-[#94A3B8] truncate">
                          {session?.officer.role}
                        </p>
                      </div>
                    </div>
                    <span className="rounded-full border border-[#00D084]/40 bg-[#00D084]/15 px-2 py-0.5 text-[10px] font-semibold text-[#20E39A]">
                      {session?.officer.accountStatus}
                    </span>
                  </div>

                  <div className="mt-3 space-y-1.5 rounded-lg bg-[#061326] p-2.5 text-[11px] border border-[#1D3552]/70">
                    <div className="flex justify-between gap-2">
                      <span className="text-[#94A3B8]">Officer ID</span>
                      <span className="font-mono-tabular font-semibold text-[#F1F5F9]">
                        {session?.officer.badgeNumber}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-[#94A3B8]">Control Zone</span>
                      <span className="text-[#CBD5E1] text-right truncate">
                        {session?.officer.assignedZone}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-2 space-y-1">
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      navigate('/settings');
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-[#CBD5E1] hover:bg-[#0D1D32] hover:text-white cursor-pointer"
                  >
                    <Settings className="h-3.5 w-3.5 text-[#94A3B8]" />
                    Officer Profile &amp; Settings
                  </button>
                  <button
                    type="button"
                    onClick={() => setLogoutConfirmOpen(true)}
                    className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-semibold text-[#FCA5A5] hover:bg-[#EF4444]/15 hover:text-[#EF4444] cursor-pointer"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Logout Session
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      <ConfirmDialog
        open={logoutConfirmOpen}
        title="Confirm Officer Logout"
        description="Are you sure you want to end your SERTOS Bengaluru Traffic Police control session? Active dashboard polling will stop and cached operational data will be cleared."
        confirmLabel="Logout"
        variant="danger"
        onConfirm={() => void handleConfirmLogout()}
        onCancel={() => setLogoutConfirmOpen(false)}
      />
    </>
  );
};
