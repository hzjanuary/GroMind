// src/lib/demoConfig.js

/**
 * Compile-time public demo flag parser.
 * Only the exact literal string 'true' activates locked public demo mode.
 */
export function isPublicDemoFlag(rawValue) {
  return rawValue === 'true';
}

const vitePublicDemo =
  typeof import.meta !== 'undefined' && import.meta.env
    ? import.meta.env.VITE_PUBLIC_DEMO
    : undefined;

export const IS_PUBLIC_DEMO = isPublicDemoFlag(vitePublicDemo);

export const PUBLIC_DEMO_BANNER_LABEL =
  'Bản xem trước công khai (chỉ đọc · dữ liệu mẫu)';

export const PUBLIC_DEMO_BLOCKED_CODE = 'ERR_PUBLIC_DEMO_BLOCKED';

/**
 * Create a structured local error when outbound API requests are blocked in public demo.
 */
export function createPublicDemoBlockedError(config = {}) {
  const method = String(config?.method || 'GET').toUpperCase();
  const url = String(config?.url || '');
  const target = url ? `${method} ${url}` : method;
  const error = new Error(
    `Public read-only demo blocks outbound API request (${target}).`,
  );
  error.name = 'PublicDemoBlockedError';
  error.code = PUBLIC_DEMO_BLOCKED_CODE;
  error.isPublicDemoBlocked = true;
  error.config = config;
  return error;
}

/**
 * Determine initial demo mode on startup.
 * - When publicDemo is true, starts in synthetic demo immediately without reading storage.
 * - When publicDemo is false, preserves opt-in sessionStorage local demo behavior.
 */
export function resolveInitialDemoMode({
  publicDemo = IS_PUBLIC_DEMO,
  readStoredFlag = null,
} = {}) {
  if (publicDemo) {
    return true;
  }
  if (typeof readStoredFlag === 'function') {
    try {
      return readStoredFlag() === 'true';
    } catch {
      return false;
    }
  }
  return false;
}

/**
 * Compute next demo mode state.
 * In locked public demo mode, switching to live mode (false) is impossible.
 */
export function resolveNextDemoMode(
  requestedDemoMode,
  publicDemo = IS_PUBLIC_DEMO,
) {
  if (publicDemo) {
    return true;
  }
  return Boolean(requestedDemoMode);
}
