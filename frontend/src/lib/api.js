// src/lib/api.js
import axios from 'axios';
import {
  DEFAULT_API_BASE_URL,
  resolveApiBaseUrl,
  buildApiUrl,
} from './apiConfig.js';

export { DEFAULT_API_BASE_URL, resolveApiBaseUrl, buildApiUrl };

const viteEnvBase =
  typeof import.meta !== 'undefined' && import.meta.env
    ? import.meta.env.VITE_API_BASE_URL
    : undefined;

export const API_BASE_URL = resolveApiBaseUrl(viteEnvBase);

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
});

export function getAuthConfig(token) {
  return token ? { headers: { Authorization: `Bearer ${token}` } } : {};
}
