import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { ENV_CONFIG } from '../../config/env';

type TokenAccessors = {
  getAccessToken: () => string | null;
  getRefreshToken: () => string | null;
  getMode: () => 'backend_jwt' | 'demo' | null;
  onTokensUpdated: (accessToken: string, refreshToken?: string) => void;
  onUnauthorized: () => void;
};

let accessors: TokenAccessors | null = null;
let refreshPromise: Promise<string | null> | null = null;

export function registerAuthAccessors(next: TokenAccessors): void {
  accessors = next;
}

export const apiClient = axios.create({
  baseURL: ENV_CONFIG.apiBaseUrl,
  timeout: 15000,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  if (accessors?.getMode() === 'backend_jwt') {
    const token = accessors.getAccessToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as
      | (InternalAxiosRequestConfig & { _retry?: boolean })
      | undefined;

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      accessors?.getMode() === 'backend_jwt' &&
      !originalRequest.url?.includes('/api/auth/login/') &&
      !originalRequest.url?.includes('/api/auth/token/refresh/')
    ) {
      originalRequest._retry = true;
      const refresh = accessors.getRefreshToken();

      if (refresh) {
        try {
          if (!refreshPromise) {
            refreshPromise = axios
              .post<{ access?: string; data?: { access?: string } }>(
                `${ENV_CONFIG.apiBaseUrl}/api/auth/token/refresh/`,
                { refresh },
                { headers: { 'Content-Type': 'application/json' }, timeout: 10000 }
              )
              .then((res) => res.data?.access || res.data?.data?.access || null)
              .finally(() => {
                refreshPromise = null;
              });
          }

          const newAccess = await refreshPromise;
          if (newAccess) {
            accessors.onTokensUpdated(newAccess);
            originalRequest.headers.Authorization = `Bearer ${newAccess}`;
            return apiClient(originalRequest);
          }
        } catch {
          accessors.onUnauthorized();
          return Promise.reject(error);
        }
      }

      accessors.onUnauthorized();
    }

    return Promise.reject(error);
  }
);
