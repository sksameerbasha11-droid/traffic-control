/**
 * Centralized SERTOS environment and authentication mode configuration.
 * Avoids scattering credentials or API URLs across UI components.
 */

const rawApiBase = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim();
const rawGoogleMapsApiKey = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined)?.trim();

// In Vite dev mode, proxy /api through localhost to avoid browser CORS blocks on the Render host.
export const ENV_CONFIG = {
  apiBaseUrl: import.meta.env.DEV ? '' : rawApiBase || 'https://sertos.onrender.com',
  remoteBackendDisplayUrl: rawApiBase || 'https://sertos.onrender.com',
  googleMapsApiKey: rawGoogleMapsApiKey || '',
  enableDemoMode: (import.meta.env.VITE_ENABLE_DEMO_MODE as string | undefined) !== 'false',
  demoCredentials: {
    officerId: (import.meta.env.VITE_DEMO_OFFICER_ID as string | undefined) || 'BTP-INSP-1042',
    password: (import.meta.env.VITE_DEMO_OFFICER_PASSWORD as string | undefined) || 'sertos-demo-2026',
  },
  timezone: 'Asia/Kolkata',
} as const;
