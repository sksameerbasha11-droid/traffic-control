import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  CheckCheck,
  Trash2,
  X,
  AlertOctagon,
  Navigation,
  TrafficCone,
  ShieldCheck,
} from 'lucide-react';
import { useSertos } from '../../context/SertosContext';
import type { AppNotification } from '../../types/sertos';

type NotificationCenterProps = {
  open: boolean;
  onClose: () => void;
};

function categoryIcon(category: AppNotification['category']) {
  switch (category) {
    case 'New emergency':
      return <AlertOctagon className="h-4 w-4 text-[#EF4444]" />;
    case 'Ambulance approaching':
      return <Navigation className="h-4 w-4 text-[#24A8FF]" />;
    case 'Traffic congestion':
      return <TrafficCone className="h-4 w-4 text-[#F59E0B]" />;
    case 'Route cleared':
    case 'Police unit assigned':
    case 'Signal update':
      return <ShieldCheck className="h-4 w-4 text-[#20E39A]" />;
  }
}

export const NotificationCenter: React.FC<NotificationCenterProps> = ({ open, onClose }) => {
  const navigate = useNavigate();
  const {
    notifications,
    unreadNotificationCount,
    markNotificationRead,
    markAllNotificationsRead,
    clearNotifications,
    setSelectedIncidentId,
  } = useSertos();

  if (!open) return null;

  const handleOpenNotification = (notif: AppNotification) => {
    markNotificationRead(notif.id);
    if (notif.incidentId) {
      setSelectedIncidentId(notif.incidentId);
    }
    navigate(notif.targetRoute);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-[2px]">
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />
      <aside
        className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[#1D3552] bg-[#061326] shadow-2xl"
        aria-label="Notification Center"
      >
        <div className="flex items-center justify-between border-b border-[#1D3552] px-4 py-3.5">
          <div className="flex items-center gap-2">
            <Bell className="h-4 w-4 text-[#20E39A]" />
            <h2 className="text-sm font-semibold text-[#F1F5F9]">Notification Center</h2>
            {unreadNotificationCount > 0 && (
              <span className="rounded-full bg-[#EF4444]/20 border border-[#EF4444]/40 px-2 py-0.5 text-[11px] font-semibold text-[#FCA5A5]">
                {unreadNotificationCount} unread
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close notifications"
            className="rounded-lg p-1.5 text-[#94A3B8] hover:bg-[#0D1D32] hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex items-center justify-between border-b border-[#1D3552]/70 bg-[#0A1729] px-4 py-2">
          <button
            type="button"
            onClick={markAllNotificationsRead}
            disabled={notifications.length === 0}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#24A8FF] hover:text-[#60C2FF] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
          >
            <CheckCheck className="h-3.5 w-3.5" />
            Mark all as read
          </button>
          <button
            type="button"
            onClick={clearNotifications}
            disabled={notifications.length === 0}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#94A3B8] hover:text-[#EF4444] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear notifications
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <Bell className="h-8 w-8 text-[#1D3552] mb-2" />
              <p className="text-sm font-medium text-[#94A3B8]">No active notifications</p>
              <p className="text-xs text-[#64748B] mt-1">
                Emergency alerts and route updates will appear here.
              </p>
            </div>
          ) : (
            notifications.map((notif) => (
              <div
                key={notif.id}
                className={`rounded-xl border p-3 transition-colors ${
                  notif.read
                    ? 'border-[#1D3552]/60 bg-[#0A1729]/60'
                    : 'border-[#24A8FF]/45 bg-[#0D1D32]'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <div className="mt-0.5 rounded-lg bg-[#061326] p-1.5 border border-[#1D3552]">
                    {categoryIcon(notif.category)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-[#94A3B8]">
                        {notif.category}
                      </span>
                      <span className="font-mono-tabular text-[10px] text-[#64748B]">
                        {notif.timestamp}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleOpenNotification(notif)}
                      className="mt-0.5 text-left text-xs font-semibold text-[#F1F5F9] hover:text-[#24A8FF] cursor-pointer"
                    >
                      {notif.title}
                    </button>
                    <p className="mt-1 text-[11px] text-[#94A3B8] leading-relaxed">
                      {notif.message}
                    </p>
                    <div className="mt-2 flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => handleOpenNotification(notif)}
                        className="text-[11px] font-semibold text-[#20E39A] hover:underline cursor-pointer"
                      >
                        Open Incident →
                      </button>
                      {!notif.read && (
                        <button
                          type="button"
                          onClick={() => markNotificationRead(notif.id)}
                          className="text-[11px] text-[#94A3B8] hover:text-white cursor-pointer"
                        >
                          Mark as read
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </aside>
    </div>
  );
};
