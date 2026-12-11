import axios from 'axios';
import { ENV_CONFIG } from '../../config/env';
import type { AuthMode, AuthSession, OfficerProfile } from '../../types/sertos';
import { apiClient, registerAuthAccessors } from '../api/client';

const SESSION_STORAGE_KEY = 'sertos_btp_auth_session';

export type LoginParams = {
  identifier: string;
  password: string;
  rememberMe: boolean;
  mode: AuthMode;
};

type BackendLoginResponse = {
  success?: boolean;
  message?: string;
  access?: string;
  refresh?: string;
  user?: Record<string, unknown>;
  data?: {
    access?: string;
    refresh?: string;
    tokens?: { access?: string; refresh?: string };
    user?: Record<string, unknown>;
  };
};

function decodeJwtExpiry(token: string): number | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
    return typeof payload.exp === 'number' ? payload.exp * 1000 : null;
  } catch {
    return null;
  }
}

function mapBackendUserToOfficer(
  rawUser: Record<string, unknown> | undefined,
  fallbackUsername: string
): OfficerProfile {
  const fullName =
    [rawUser?.first_name, rawUser?.last_name].filter(Boolean).join(' ').trim() ||
    (typeof rawUser?.full_name === 'string' && rawUser.full_name) ||
    (typeof rawUser?.name === 'string' && rawUser.name) ||
    fallbackUsername;

  return {
    id: String(rawUser?.id ?? fallbackUsername),
    username: String(rawUser?.username ?? fallbackUsername),
    name: fullName,
    role: String(rawUser?.role ?? 'Traffic Inspector'),
    division: String(rawUser?.division ?? 'Central Traffic Division'),
    assignedZone: String(rawUser?.assigned_zone ?? 'MG Road & CBD Corridor'),
    badgeNumber: String(rawUser?.badge_number ?? fallbackUsername),
    contactEmail: String(rawUser?.email ?? 'inspector@btp.sertos.in'),
    contactPhone: String(rawUser?.phone ?? '+91 80 2286 8550'),
    accountStatus: 'Active',
  };
}

function buildDemoOfficer(identifier: string): OfficerProfile {
  return {
    id: 'demo-officer-1042',
    username: identifier,
    name: 'Inspector Vikramaditya Rao',
    role: 'Traffic Inspector (Demo)',
    division: 'Bengaluru Central Traffic Division',
    assignedZone: 'MG Road • Trinity Circle • VVIT Corridor',
    badgeNumber: ENV_CONFIG.demoCredentials.officerId,
    contactEmail: 'v.rao@btp-demo.local',
    contactPhone: '+91 80 2294 3000',
    accountStatus: 'Demo Session',
  };
}

function persistSession(session: AuthSession): void {
  const payload = JSON.stringify(session);
  sessionStorage.removeItem(SESSION_STORAGE_KEY);
  localStorage.removeItem(SESSION_STORAGE_KEY);
  if (session.rememberMe) {
    localStorage.setItem(SESSION_STORAGE_KEY, payload);
  } else {
    sessionStorage.setItem(SESSION_STORAGE_KEY, payload);
  }
}

export function loadStoredSession(): AuthSession | null {
  try {
    const raw =
      localStorage.getItem(SESSION_STORAGE_KEY) ||
      sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthSession;
    if (!parsed?.accessToken || !parsed?.officer) return null;
    if (parsed.expiresAt && Date.now() >= parsed.expiresAt) {
      clearStoredSession();
      return null;
    }
    return parsed;
  } catch {
    clearStoredSession();
    return null;
  }
}

export function clearStoredSession(): void {
  localStorage.removeItem(SESSION_STORAGE_KEY);
  sessionStorage.removeItem(SESSION_STORAGE_KEY);
}

export function configureAuthInterceptors(onUnauthorized: () => void): void {
  registerAuthAccessors({
    getAccessToken: () => loadStoredSession()?.accessToken ?? null,
    getRefreshToken: () => loadStoredSession()?.refreshToken ?? null,
    getMode: () => loadStoredSession()?.mode ?? null,
    onTokensUpdated: (accessToken, refreshToken) => {
      const current = loadStoredSession();
      if (!current) return;
      const updated: AuthSession = {
        ...current,
        accessToken,
        refreshToken: refreshToken ?? current.refreshToken,
        expiresAt: decodeJwtExpiry(accessToken) ?? Date.now() + 60 * 60 * 1000,
      };
      persistSession(updated);
    },
    onUnauthorized: () => {
      clearStoredSession();
      onUnauthorized();
    },
  });
}

export async function loginOfficer(params: LoginParams): Promise<AuthSession> {
  const identifier = params.identifier.trim();
  const password = params.password;

  if (!identifier || !password) {
    throw new Error('Officer ID / Username and password are required.');
  }

  if (params.mode === 'demo') {
    if (!ENV_CONFIG.enableDemoMode) {
      throw new Error('Demo Mode is disabled in this environment configuration.');
    }

    // Small realistic validation delay for UX feedback
    await new Promise((resolve) => setTimeout(resolve, 450));

    const expectedUser = ENV_CONFIG.demoCredentials.officerId.toLowerCase();
    const matchesDemoUser =
      identifier.toLowerCase() === expectedUser ||
      identifier.toLowerCase() === 'inspector@btp.sertos.in';

    if (!matchesDemoUser || password !== ENV_CONFIG.demoCredentials.password) {
      throw new Error('Invalid demo credentials. Check the Demo Mode credentials card.');
    }

    const session: AuthSession = {
      mode: 'demo',
      accessToken: `demo-token-${Date.now()}`,
      expiresAt: Date.now() + 8 * 60 * 60 * 1000,
      rememberMe: params.rememberMe,
      officer: buildDemoOfficer(identifier),
      loginTimestamp: new Date().toISOString(),
    };
    persistSession(session);
    return session;
  }

  // Real SERTOS Django JWT authentication
  try {
    const res = await apiClient.post<BackendLoginResponse>('/api/auth/login/', {
      username: identifier,
      password,
    });

    const body = res.data;
    const accessToken =
      body.access || body.data?.access || body.data?.tokens?.access;
    const refreshToken =
      body.refresh || body.data?.refresh || body.data?.tokens?.refresh;

    if (!accessToken) {
      throw new Error(body.message || 'Authentication succeeded without an access token.');
    }

    let rawUser = body.user || body.data?.user;
    if (!rawUser) {
      try {
        const profileRes = await apiClient.get('/api/auth/profile/', {
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        rawUser = profileRes.data?.data || profileRes.data;
      } catch {
        rawUser = undefined;
      }
    }

    const session: AuthSession = {
      mode: 'backend_jwt',
      accessToken,
      refreshToken,
      expiresAt: decodeJwtExpiry(accessToken) ?? Date.now() + 60 * 60 * 1000,
      rememberMe: params.rememberMe,
      officer: mapBackendUserToOfficer(rawUser, identifier),
      loginTimestamp: new Date().toISOString(),
    };
    persistSession(session);
    return session;
  } catch (err) {
    if (axios.isAxiosError(err)) {
      const status = err.response?.status;
      const data = err.response?.data as { message?: string; detail?: string } | undefined;
      if (status === 400 || status === 401) {
        throw new Error(
          data?.detail || data?.message || 'Invalid Officer ID or password.'
        );
      }
      if (status && status >= 500) {
        throw new Error(
          'SERTOS backend returned a server error (database currently offline). Use Demo Mode to explore the system.'
        );
      }
      throw new Error(
        'Unable to reach the SERTOS backend. Verify network connectivity or switch to Demo Mode.'
      );
    }
    throw err instanceof Error ? err : new Error('Authentication failed.');
  }
}

export async function logoutOfficer(session: AuthSession | null): Promise<void> {
  if (session?.mode === 'backend_jwt' && session.accessToken) {
    try {
      await apiClient.post(
        '/api/auth/logout/',
        session.refreshToken ? { refresh: session.refreshToken } : {}
      );
    } catch {
      // Always clear local session even if backend logout fails or is unreachable
    }
  }
  clearStoredSession();
}
