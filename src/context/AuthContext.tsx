import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  clearStoredSession,
  configureAuthInterceptors,
  loadStoredSession,
  loginOfficer,
  logoutOfficer,
  type LoginParams,
} from '../services/auth/authService';
import type { AuthSession } from '../types/sertos';

type AuthContextValue = {
  session: AuthSession | null;
  isAuthenticated: boolean;
  isInitializing: boolean;
  logoutNotice: string | null;
  loginHistory: { timestamp: string; mode: string; officerId: string }[];
  login: (params: LoginParams) => Promise<AuthSession>;
  logout: (reason?: string) => Promise<void>;
  clearLogoutNotice: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<AuthSession | null>(() => loadStoredSession());
  const [isInitializing, setIsInitializing] = useState(true);
  const [logoutNotice, setLogoutNotice] = useState<string | null>(null);
  const [loginHistory, setLoginHistory] = useState<
    { timestamp: string; mode: string; officerId: string }[]
  >(() => {
    const existing = loadStoredSession();
    return existing
      ? [
          {
            timestamp: existing.loginTimestamp,
            mode: existing.mode === 'demo' ? 'Demo Mode' : 'Backend JWT',
            officerId: existing.officer.badgeNumber,
          },
        ]
      : [];
  });

  const handleForcedUnauthorized = useCallback(() => {
    clearStoredSession();
    setSession(null);
    setLogoutNotice('Session expired or unauthorized. Please sign in again.');
  }, []);

  useEffect(() => {
    configureAuthInterceptors(handleForcedUnauthorized);
    setIsInitializing(false);
  }, [handleForcedUnauthorized]);

  // Monitor token expiry while tab stays open
  useEffect(() => {
    if (!session?.expiresAt) return;
    const msUntilExpiry = session.expiresAt - Date.now();
    if (msUntilExpiry <= 0) {
      handleForcedUnauthorized();
      return;
    }
    const timer = window.setTimeout(() => {
      handleForcedUnauthorized();
    }, Math.min(msUntilExpiry, 2_147_483_647));

    return () => window.clearTimeout(timer);
  }, [session, handleForcedUnauthorized]);

  const login = useCallback(async (params: LoginParams) => {
    const newSession = await loginOfficer(params);
    setSession(newSession);
    setLogoutNotice(null);
    setLoginHistory((prev) => [
      {
        timestamp: newSession.loginTimestamp,
        mode: newSession.mode === 'demo' ? 'Demo Mode' : 'Backend JWT',
        officerId: newSession.officer.badgeNumber,
      },
      ...prev.slice(0, 9),
    ]);
    return newSession;
  }, []);

  const logout = useCallback(
    async (reason = 'Logged out successfully') => {
      await logoutOfficer(session);
      setSession(null);
      setLogoutNotice(reason);
    },
    [session]
  );

  const clearLogoutNotice = useCallback(() => setLogoutNotice(null), []);

  return (
    <AuthContext.Provider
      value={{
        session,
        isAuthenticated: Boolean(session),
        isInitializing,
        logoutNotice,
        loginHistory,
        login,
        logout,
        clearLogoutNotice,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
