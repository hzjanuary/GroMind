// src/lib/api.js
import axios from 'axios';
import {
  DEFAULT_API_BASE_URL,
  resolveApiBaseUrl,
  buildApiUrl,
} from './apiConfig.js';
import {
  IS_PUBLIC_DEMO,
  PUBLIC_DEMO_BLOCKED_CODE,
  createPublicDemoBlockedError,
} from './demoConfig.js';

export {
  DEFAULT_API_BASE_URL,
  resolveApiBaseUrl,
  buildApiUrl,
  IS_PUBLIC_DEMO,
  PUBLIC_DEMO_BLOCKED_CODE,
  createPublicDemoBlockedError,
};

const viteEnvBase =
  typeof import.meta !== 'undefined' && import.meta.env
    ? import.meta.env.VITE_API_BASE_URL
    : undefined;

export const API_BASE_URL = resolveApiBaseUrl(viteEnvBase);

/**
 * Create an Axios API client.
 * When publicDemo is enabled, fails closed locally before any HTTP adapter runs
 * (via both request interceptor and fail-closed adapter as defense-in-depth).
 */
export function createApiClient({
  baseURL = API_BASE_URL,
  timeout = 15000,
  publicDemo = IS_PUBLIC_DEMO,
  adapter,
} = {}) {
  const clientConfig = {
    baseURL,
    timeout,
  };

  if (publicDemo) {
    clientConfig.adapter = (requestConfig) =>
      Promise.reject(createPublicDemoBlockedError(requestConfig));
  } else if (adapter) {
    clientConfig.adapter = adapter;
  }

  const client = axios.create(clientConfig);

  if (publicDemo) {
    client.interceptors.request.use((requestConfig) =>
      Promise.reject(createPublicDemoBlockedError(requestConfig)),
    );
  }

  return client;
}

export const apiClient = createApiClient({
  baseURL: API_BASE_URL,
  publicDemo: IS_PUBLIC_DEMO,
});

export function getAuthConfig(token, publicDemo = IS_PUBLIC_DEMO) {
  if (publicDemo || !token) {
    return {};
  }
  return { headers: { Authorization: `Bearer ${token}` } };
}
