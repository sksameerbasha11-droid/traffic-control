import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Header } from './Header';
import { Sidebar } from './Sidebar';
import { NotificationCenter } from '../common/NotificationCenter';
import { ToastHost } from '../common/ToastHost';

export const AppLayout: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  return (
    <div className="flex h-screen w-full flex-col bg-[#020B18] text-[#F1F5F9] overflow-hidden">
      <Header
        onOpenMobileMenu={() => setMobileMenuOpen(true)}
        onOpenNotifications={() => setNotificationsOpen(true)}
      />

      <div className="flex flex-1 min-h-0 overflow-hidden">
        <Sidebar
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        <main className="flex-1 overflow-y-auto overflow-x-hidden p-3 sm:p-4">
          <Outlet />
        </main>
      </div>

      <NotificationCenter
        open={notificationsOpen}
        onClose={() => setNotificationsOpen(false)}
      />
      <ToastHost />
    </div>
  );
};
