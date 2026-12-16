// tests/publicDemo.test.js
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  IS_PUBLIC_DEMO,
  PUBLIC_DEMO_BLOCKED_CODE,
  isPublicDemoFlag,
  resolveInitialDemoMode,
  resolveNextDemoMode,
} from '../src/lib/demoConfig.js';
import { createApiClient, getAuthConfig } from '../src/lib/api.js';

test('isPublicDemoFlag only accepts the exact literal string "true"', () => {
  assert.equal(isPublicDemoFlag('true'), true);

  const rejectedValues = [
    undefined,
    null,
    '',
    'false',
    'TRUE',
    'True',
    '1',
    'yes',
    'true ',
    ' true',
    true,
    false,
    1,
    {},
  ];

  for (const value of rejectedValues) {
    assert.equal(isPublicDemoFlag(value), false);
  }
});

test('public demo locks initial and subsequent demo state without touching storage, while no-flag preserves local toggle', () => {
  assert.equal(IS_PUBLIC_DEMO, false);

  let storageReads = 0;
  const initialPublic = resolveInitialDemoMode({
    publicDemo: true,
    readStoredFlag: () => {
      storageReads += 1;
      return 'false';
    },
  });
  assert.equal(initialPublic, true);
  assert.equal(storageReads, 0);
  assert.equal(resolveNextDemoMode(false, true), true);
  assert.equal(resolveNextDemoMode(true, true), true);

  assert.equal(
    resolveInitialDemoMode({
      publicDemo: false,
      readStoredFlag: () => null,
    }),
    false,
  );
  assert.equal(
    resolveInitialDemoMode({
      publicDemo: false,
      readStoredFlag: () => 'true',
    }),
    true,
  );
  assert.equal(
    resolveInitialDemoMode({
      publicDemo: false,
      readStoredFlag: () => {
        throw new Error('storage unavailable');
      },
    }),
    false,
  );
  assert.equal(resolveNextDemoMode(true, false), true);
  assert.equal(resolveNextDemoMode(false, false), false);
});

test('createApiClient fails closed locally in public demo before any HTTP adapter runs', async () => {
  let adapterCalls = 0;
  const spyAdapter = async (config) => {
    adapterCalls += 1;
    return {
      data: { ok: true },
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
    };
  };

  const demoClient = createApiClient({
    baseURL: '/api',
    publicDemo: true,
    adapter: spyAdapter,
  });

  const assertBlockedError = (err) => {
    assert.equal(err?.name, 'PublicDemoBlockedError');
    assert.equal(err?.code, PUBLIC_DEMO_BLOCKED_CODE);
    assert.equal(err?.isPublicDemoBlocked, true);
    assert.equal(err?.response, undefined);
    return true;
  };

  await assert.rejects(
    () => demoClient.get('/products', { adapter: spyAdapter }),
    assertBlockedError,
  );
  await assert.rejects(
    () =>
      demoClient.post(
        '/orders',
        { items: [{ productId: 'demo-prod-1', quantity: 1 }] },
        { adapter: spyAdapter },
      ),
    assertBlockedError,
  );
  await assert.rejects(
    () =>
      demoClient.post(
        '/suggest-recipe',
        { mainIngredient: 'ca chua' },
        { adapter: spyAdapter },
      ),
    assertBlockedError,
  );
  await assert.rejects(
    () =>
      demoClient.post(
        '/auth/login',
        { emailOrUsername: 'demo-user', password: 'synthetic-password' },
        { adapter: spyAdapter },
      ),
    assertBlockedError,
  );

  assert.equal(adapterCalls, 0);

  // Defense-in-depth: even if interceptors are cleared, the fail-closed adapter still rejects locally.
  demoClient.interceptors.request.clear();
  await assert.rejects(
    () => demoClient.get('/categories'),
    assertBlockedError,
  );
  assert.equal(adapterCalls, 0);

  assert.deepEqual(getAuthConfig('synthetic-demo-token', true), {});
});

test('createApiClient preserves normal request behavior when publicDemo is false', async () => {
  const syntheticProducts = [
    { _id: 'syn-1', name: 'Rau cải mẫu', price: 20000, unit: '300g' },
  ];
  let adapterCalls = 0;
  const spyAdapter = async (config) => {
    adapterCalls += 1;
    return {
      data: syntheticProducts,
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
    };
  };

  const liveClient = createApiClient({
    baseURL: '/api',
    publicDemo: false,
    adapter: spyAdapter,
  });

  const response = await liveClient.get('/products');
  assert.equal(adapterCalls, 1);
  assert.deepEqual(response.data, syntheticProducts);

  assert.deepEqual(getAuthConfig('synthetic-live-token', false), {
    headers: { Authorization: 'Bearer synthetic-live-token' },
  });
  assert.deepEqual(getAuthConfig('', false), {});
});
