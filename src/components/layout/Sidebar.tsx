import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  Home,
  TrafficCone,
  BellRing,
  Ambulance,
  BarChart3,
  Settings,
  X,
} from 'lucide-react';
import { useSertos } from '../../context/SertosContext';
import { VidhanaSoudhaIllustration } from '../common/BrandAssets';

type SidebarProps = {
  mobileOpen: boolean;
  onCloseMobile: () => void;
};

export const Sidebar: React.FC<SidebarProps> = ({ mobileOpen, onCloseMobile }) => {
  const { activeEmergencyCount } = useSertos();

  const navItems = [
    { to: '/dashboard', label: 'Dashboard', icon: Home },
    { to: '/traffic-control', label: 'Traffic Control', icon: TrafficCone },
    {
      to: '/emergency-alerts',
      label: 'Emergency Alerts',
      icon: BellRing,
      badge: activeEmergencyCount,
    },
    { to: '/ambulance-tracking', label: 'Ambulance Tracking', icon: Ambulance },
    { to: '/reports', label: 'Reports', icon: BarChart3 },
    { to: '/settings', label: 'Settings', icon: Settings },
  ];

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-[#061326] border-r border-[#1D3552] px-3 py-4 select-none">
      <div className="space-y-1.5">
        <div className="flex items-center justify-between px-2 pb-2 lg:hidden">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
            Navigation
          </span>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation drawer"
            className="rounded-lg p-1 text-[#94A3B8] hover:bg-[#0D1D32] hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="space-y-1" aria-label="Primary Sidebar Navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onCloseMobile}
                className={({ isActive }) =>
                  `group relative flex items-center justify-between rounded-lg px-3 py-2.5 text-[13.5px] font-medium transition-all ${
                    isActive
                      ? 'bg-gradient-to-r from-[#00D084]/20 via-[#00D084]/10 to-transparent text-[#F1F5F9] border border-[#00D084]/40 shadow-[inset_3px_0_0_#20E39A]'
                      : 'text-[#CBD5E1] hover:bg-[#0D1D32] hover:text-white border border-transparent'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <div className="flex items-center gap-3">
                      <Icon
                        className={`h-[18px] w-[18px] transition-colors ${
                          isActive
                            ? 'text-[#20E39A]'
                            : 'text-[#94A3B8] group-hover:text-[#F1F5F9]'
                        }`}
                      />
                      <span>{item.label}</span>
                    </div>
                    {typeof item.badge === 'number' && item.badge > 0 && (
                      <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#EF4444] px-1.5 text-[11px] font-bold text-white shadow-sm">
                        {item.badge}
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="pt-4">
        <VidhanaSoudhaIllustration />
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="hidden lg:block w-60 shrink-0 h-full">{sidebarContent}</aside>

      {/* Mobile / Tablet drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/65 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-64 max-w-[80vw] h-full shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
};
