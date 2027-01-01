const PRODUCTION_API_BASE_URL = 'https://moviemate-l4ts.onrender.com/api';
const DEFAULT_API_BASE_URL = 'http://localhost:5000/api';
const PRODUCTION_SOCKET_URL = 'https://moviemate-l4ts.onrender.com';
const DEFAULT_SOCKET_URL = 'http://localhost:5000';

const hostname = typeof window !== 'undefined' ? window.location.hostname : '';
const isLocalhost = hostname === 'localhost' || hostname === '127.0.0.1';
const rawApiUrl = import.meta.env.VITE_API_URL;
const rawSocketUrl = import.meta.env.VITE_SOCKET_URL;
const isConfiguredProductionUrl = (url) => url?.includes('moviemate-l4ts.onrender.com');

const configuredApiUrl = rawApiUrl || (rawSocketUrl
  ? `${rawSocketUrl.replace(/\/$/, '')}/api`
  : '');

export const API_BASE_URL = isLocalhost && isConfiguredProductionUrl(configuredApiUrl)
  ? DEFAULT_API_BASE_URL
  : isLocalhost
    ? configuredApiUrl || DEFAULT_API_BASE_URL
    : PRODUCTION_API_BASE_URL;

const configuredSocketUrl = rawSocketUrl || (rawApiUrl
  ? rawApiUrl.replace(/\/api\/?$/, '')
  : '');

export const SOCKET_BASE_URL = isLocalhost && isConfiguredProductionUrl(configuredSocketUrl)
  ? DEFAULT_SOCKET_URL
  : isLocalhost
    ? configuredSocketUrl || DEFAULT_SOCKET_URL
    : PRODUCTION_SOCKET_URL;
