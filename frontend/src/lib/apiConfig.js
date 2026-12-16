// src/lib/apiConfig.js

export const DEFAULT_API_BASE_URL = '/api';

/**
 * Resolve API base URL from Vite env value, defaulting to same-origin '/api'.
 * Never hardcodes localhost URLs in frontend code.
 */
export function resolveApiBaseUrl(rawValue) {
  if (typeof rawValue !== 'string') {
    return DEFAULT_API_BASE_URL;
  }
  const trimmed = rawValue.trim();
  if (!trimmed) {
    return DEFAULT_API_BASE_URL;
  }
  return trimmed.replace(/\/+$/, '');
}

/**
 * Safely join an API base URL with an endpoint path.
 */
export function buildApiUrl(path = '', baseUrl = DEFAULT_API_BASE_URL) {
  const normalizedBase = resolveApiBaseUrl(baseUrl);
  const rawPath = String(path || '').trim();
  if (!rawPath) return normalizedBase;

  const cleanPath = rawPath.startsWith('/') ? rawPath : `/${rawPath}`;

  if (
    normalizedBase.endsWith('/api') &&
    (cleanPath === '/api' || cleanPath.startsWith('/api/'))
  ) {
    return `${normalizedBase}${cleanPath.slice(4)}`;
  }

  return `${normalizedBase}${cleanPath}`;
}
