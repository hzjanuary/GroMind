// src/lib/vietnamese.js

/**
 * Normalize Vietnamese text for accent-insensitive and case-insensitive search.
 * Explicitly converts đ/Đ -> d before Unicode NFD diacritic stripping.
 */
export function normalizeVietnamese(text) {
  if (text === null || text === undefined) return '';
  return String(text)
    .replace(/[đĐ]/g, 'd')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Canonical Vietnamese URL slug generator (handles đ/Đ -> d cleanly).
 */
export function slugifyVietnamese(text) {
  const normalized = normalizeVietnamese(text);
  return normalized
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Legacy NFD-only slug generator kept strictly for backward-compatible
 * route matching of older URLs created before đ/Đ handling was fixed.
 */
export function slugifyLegacy(text) {
  if (text === null || text === undefined) return '';
  return String(text)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, '-')
    .replace(/[^\w-]+/g, '')
    .replace(/--+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Check whether a URL slug matches a Vietnamese name (canonical or legacy).
 */
export function matchesSlug(name, slug) {
  if (!name || !slug) return false;
  let decodedSlug = String(slug);
  try {
    decodedSlug = decodeURIComponent(decodedSlug);
  } catch {
    // Keep raw slug if malformed URI sequence
  }
  const normalizedTarget = decodedSlug.trim().toLowerCase();
  return (
    slugifyVietnamese(name) === normalizedTarget ||
    slugifyLegacy(name) === normalizedTarget
  );
}

/**
 * Vietnamese accent-insensitive (including đ/Đ) multi-token substring match.
 * Every whitespace-separated token in query must match within text.
 */
export function matchesVietnameseSearch(text, query) {
  const normalizedQuery = normalizeVietnamese(query);
  if (!normalizedQuery) return true;
  const normalizedText = normalizeVietnamese(text);
  if (!normalizedText) return false;

  const tokens = normalizedQuery.split(' ').filter(Boolean);
  return tokens.every((token) => normalizedText.includes(token));
}
