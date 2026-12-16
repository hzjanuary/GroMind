const assert = require('node:assert/strict');
const { test } = require('node:test');
const { normalizeOrderItems, quoteOrder } = require('../src/services/orderPricing');
const a = '000000000000000000000901';
const b = '000000000000000000000902';
const now = Date.parse('2026-12-16T09:00:00Z');

test('combines separate cart entries for the same grocery item', () => {
  assert.deepEqual([...normalizeOrderItems([{ productId: a, quantity: 1 }, { productId: a, quantity: 2 }])], [[a, 3]]);
});

test('an empty cart cannot be priced', () => {
  assert.equal(normalizeOrderItems([]), null);
});

test('prices current and expired offers consistently, with integer VND amounts', () => {
  const cart = normalizeOrderItems([{ productId: a, quantity: 2 }, { productId: b, quantity: 1 }]);
  const catalog = [
    { _id: a, name: 'Cải thìa', price: 17005, isFeatured: true, discountPercent: 10, discountEndTime: '2026-12-17T00:00:00Z' },
    { _id: b, name: 'Gạo lứt', price: 36000, isFeatured: true, discountPercent: 25, discountEndTime: '2026-12-16T09:00:00Z' },
  ];
  assert.deepEqual(quoteOrder(cart, catalog, now), {
    items: [
      { productId: a, name: 'Cải thìa', quantity: 2, price: 15305 },
      { productId: b, name: 'Gạo lứt', quantity: 1, price: 36000 },
    ],
    totalAmount: 66610,
  });
});

test('does not quote a cart when a listed item is removed from the catalog', () => {
  assert.equal(quoteOrder(normalizeOrderItems([{ productId: a, quantity: 2 }]), [], now), null);
});
