import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { SertosProvider } from './context/SertosContext';
import { AppLayout } from './components/layout/AppLayout';
import { GuestOnlyRoute, ProtectedRoute } from './router/ProtectedRoute';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { TrafficControlPage } from './pages/TrafficControlPage';
import { EmergencyAlertsPage } from './pages/EmergencyAlertsPage';
import { AmbulanceTrackingPage } from './pages/AmbulanceTrackingPage';
import { ReportsPage } from './pages/ReportsPage';
import { SettingsPage } from './pages/SettingsPage';

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <SertosProvider>
          <Routes>
            <Route
              path="/login"
              element={
                <GuestOnlyRoute>
                  <LoginPage />
                </GuestOnlyRoute>
              }
            />

            <Route
              element={
                <ProtectedRoute>
                  <AppLayout />
                </ProtectedRoute>
              }
            >
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/traffic-control" element={<TrafficControlPage />} />
              <Route path="/emergency-alerts" element={<EmergencyAlertsPage />} />
              <Route path="/ambulance-tracking" element={<AmbulanceTrackingPage />} />
              <Route path="/reports" element={<ReportsPage />} />
              <Route path="/settings" element={<SettingsPage />} />
            </Route>

            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </SertosProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
