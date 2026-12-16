// tests/api.test.js
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_API_BASE_URL,
  resolveApiBaseUrl,
  buildApiUrl,
} from '../src/lib/apiConfig.js';

test('resolveApiBaseUrl defaults to same-origin /api without hardcoded localhost', () => {
  assert.equal(DEFAULT_API_BASE_URL, '/api');
  assert.equal(resolveApiBaseUrl(undefined), '/api');
  assert.equal(resolveApiBaseUrl(''), '/api');
  assert.equal(resolveApiBaseUrl('   '), '/api');
  assert.equal(resolveApiBaseUrl('/api/'), '/api');
});

test('resolveApiBaseUrl preserves explicit VITE_API_BASE_URL values cleanly', () => {
  assert.equal(
    resolveApiBaseUrl('https://shop.example.com/api/'),
    'https://shop.example.com/api',
  );
  assert.equal(resolveApiBaseUrl('/custom-api///'), '/custom-api');
});

test('buildApiUrl joins paths cleanly and avoids duplicate /api prefix', () => {
  assert.equal(buildApiUrl('/products'), '/api/products');
  assert.equal(buildApiUrl('products'), '/api/products');
  assert.equal(buildApiUrl('/api/products', '/api'), '/api/products');
  assert.equal(
    buildApiUrl('/orders/my', 'https://shop.example.com/api/'),
    'https://shop.example.com/api/orders/my',
  );
});
