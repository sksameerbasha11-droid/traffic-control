import React, { useState } from 'react';
import { KpiRow } from '../components/dashboard/KpiRow';
import { LiveTrafficMap } from '../components/map/LiveTrafficMap';
import { LiveCctvCard } from '../components/dashboard/LiveCctvCard';
import { TrafficOverviewCard } from '../components/dashboard/TrafficOverviewCard';
import { EmergencyDetailsPanel } from '../components/dashboard/EmergencyDetailsPanel';
import { RouteStatusPanel } from '../components/dashboard/RouteStatusPanel';
import { TrafficSignalControlCard } from '../components/dashboard/TrafficSignalControlCard';
import { PoliceActionsCard } from '../components/dashboard/PoliceActionsCard';
import { EmergencyDetailsDrawer } from '../components/emergency/EmergencyDetailsDrawer';
import type { EmergencyAlert } from '../types/sertos';

export const DashboardPage: React.FC = () => {
  const [drawerAlert, setDrawerAlert] = useState<EmergencyAlert | null>(null);

  return (
    <div className="space-y-3.5 max-w-[1680px] mx-auto">
      {/* Top KPI Row */}
      <KpiRow />

      {/* Main Dashboard 2-Column Command Grid matching Reference Image */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-3.5 items-start">
        {/* Left/Center Main Focus: Map + Bottom CCTV & Traffic Overview */}
        <div className="xl:col-span-8 space-y-3.5">
          <LiveTrafficMap heightClass="h-[360px] sm:h-[405px]" />

          <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5">
            <div className="md:col-span-5">
              <LiveCctvCard />
            </div>
            <div className="md:col-span-7">
              <TrafficOverviewCard />
            </div>
          </div>
        </div>

        {/* Right Operations Column: Emergency Details -> Route Status -> Signal Control -> Police Actions */}
        <div className="xl:col-span-4 space-y-3.5">
          <EmergencyDetailsPanel onViewDetails={(alert) => setDrawerAlert(alert)} />
          <RouteStatusPanel />
          <TrafficSignalControlCard />
          <PoliceActionsCard />
        </div>
      </div>

      <EmergencyDetailsDrawer
        alert={drawerAlert}
        onClose={() => setDrawerAlert(null)}
      />
    </div>
  );
};
