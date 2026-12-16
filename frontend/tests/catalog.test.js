// tests/catalog.test.js
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getProductPricing,
  filterProducts,
  attachCategoryCounts,
  getTrustedImageUrl,
} from '../src/lib/catalog.js';
import {
  SYNTHETIC_CATEGORIES,
  SYNTHETIC_PRODUCTS,
} from '../src/lib/demoData.js';

test('getProductPricing only applies discount when featured and active', () => {
  const now = new Date('2026-12-16T10:00:00Z').getTime();

  const activeFeatured = getProductPricing(
    {
      price: 100000,
      isFeatured: true,
      discountPercent: 20,
      discountEndTime: '2026-12-20T00:00:00Z',
    },
    now,
  );
  assert.equal(activeFeatured.hasDiscount, true);
  assert.equal(activeFeatured.finalPrice, 80000);
  assert.equal(activeFeatured.discountPercent, 20);

  const expiredFeatured = getProductPricing(
    {
      price: 100000,
      isFeatured: true,
      discountPercent: 20,
      discountEndTime: '2026-12-10T00:00:00Z',
    },
    now,
  );
  assert.equal(expiredFeatured.hasDiscount, false);
  assert.equal(expiredFeatured.finalPrice, 100000);

  const regularProduct = getProductPricing(
    {
      price: 50000,
      isFeatured: false,
      discountPercent: 15,
    },
    now,
  );
  assert.equal(regularProduct.hasDiscount, false);
  assert.equal(regularProduct.finalPrice, 50000);
});

test('filterProducts filters by category, Vietnamese đ search, discount, and sort', () => {
  const categoryMap = new Map(
    SYNTHETIC_CATEGORIES.map((c) => [String(c._id), c.name]),
  );

  const dauMatches = filterProducts(SYNTHETIC_PRODUCTS, {
    query: 'dau',
    categoryMap,
  });
  assert.ok(dauMatches.some((p) => p.name.includes('Đậu phụ')));
  assert.ok(dauMatches.some((p) => p.name.includes('Đậu cô ve')));

  const discountedOnly = filterProducts(SYNTHETIC_PRODUCTS, {
    onlyDiscounted: true,
    sortBy: 'price-asc',
  });
  assert.ok(discountedOnly.length > 0);
  assert.ok(discountedOnly.every((p) => getProductPricing(p).hasDiscount));
  for (let i = 1; i < discountedOnly.length; i += 1) {
    assert.ok(
      getProductPricing(discountedOnly[i - 1]).finalPrice <=
        getProductPricing(discountedOnly[i]).finalPrice,
    );
  }
});

test('attachCategoryCounts calculates accurate product counts per category', () => {
  const withCounts = attachCategoryCounts(
    SYNTHETIC_CATEGORIES,
    SYNTHETIC_PRODUCTS,
  );
  const totalCounted = withCounts.reduce((sum, c) => sum + c.productCount, 0);
  assert.equal(totalCounted, SYNTHETIC_PRODUCTS.length);
});

test('getTrustedImageUrl rejects random picsum placeholders and demo data has no remote photos', () => {
  assert.equal(
    getTrustedImageUrl('https://picsum.photos/seed/abc/400/400.jpg'),
    null,
  );
  assert.equal(getTrustedImageUrl(''), null);
  assert.equal(
    getTrustedImageUrl('/images/local-produce.webp'),
    '/images/local-produce.webp',
  );

  for (const prod of SYNTHETIC_PRODUCTS) {
    assert.equal(prod.image, undefined);
    assert.equal(prod.rating, undefined);
    assert.equal(prod.reviews, undefined);
  }
});
