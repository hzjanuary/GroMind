import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { test } from 'node:test';
import { getDemoProductPhoto } from '../src/lib/demoProductPhotos.js';
import { SYNTHETIC_PRODUCTS } from '../src/lib/demoData.js';

test('each synthetic item has one of 12 distinct, local photo assignments and descriptive alt text', () => {
  const photos = SYNTHETIC_PRODUCTS.map(getDemoProductPhoto);
  assert.equal(photos.length, 12);
  assert.equal(photos.filter(Boolean).length, 12);
  assert.equal(new Set(photos.map(({ src, row, column }) => [src, row, column].join(':'))).size, 12);
  photos.forEach((photo, index) => {
    assert.match(photo.src, /^\/catalog-photos\/(produce|pantry|staples)\.webp$/);
    assert.equal(photo.alt, `Ảnh minh họa: ${SYNTHETIC_PRODUCTS[index].name}`);
  });
});

test('only known synthetic SKU and name pairs are allowed to use demo photography', () => {
  assert.equal(getDemoProductPhoto(null), null);
  assert.equal(getDemoProductPhoto({ _id: '1', name: SYNTHETIC_PRODUCTS[0].name }), null);
  assert.equal(getDemoProductPhoto({ _id: 'demo-prod-1', name: 'Other' }), null);
});

test('three optimized local WebP atlases are present and under 540 KiB total', () => {
  let total = 0;
  for (const { src } of new Map(SYNTHETIC_PRODUCTS.map(item => {
    const photo = getDemoProductPhoto(item);
    return [photo.src, photo];
  })).values()) {
    const asset = new URL(`../public${src}`, import.meta.url);
    assert.ok(existsSync(asset), src);
    const file = readFileSync(asset);
    assert.equal(file.subarray(8, 12).toString(), 'WEBP');
    total += statSync(asset).size;
  }
  assert.ok(total > 0 && total < 540 * 1024, String(total));
});
