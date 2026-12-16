
const assert = require('node:assert/strict');
const { test } = require('node:test');
process.env.JWT_SECRET = 'isolated-test-only-signing-key-do-not-use-outside-tests';
const jwt = require('jsonwebtoken');
const Product = require('../src/models/productModel');
const Order = require('../src/models/orderModel');
const User = require('../src/models/userModel');
const { createOrder } = require('../src/controllers/orderController');

const productId = '000000000000000000000981';
const userId = '000000000000000000000982';
const catalog = [{ _id: productId, name: 'Cải thìa', price: 18000, isFeatured: true, discountPercent: 10 }];

test('creates orders with a server-priced snapshot and asks for confirmation again after a price change', async (t) => {
  const persisted = [];
  t.mock.method(Product, 'find', () => ({ lean: async () => catalog }));
  t.mock.method(User, 'findById', () => ({ lean: async () => ({ username: 'fixture-shopper' }) }));
  t.mock.method(Order.prototype, 'save', async function () {
    persisted.push(this.toObject());
    return this;
  });
  const token = jwt.sign({ id: userId }, process.env.JWT_SECRET);
  const request = {
    headers: { authorization: 'Bearer ' + token },
    body: {
      items: [{ productId, quantity: 2 }],
      customerName: 'Test shopper',
      phone: '0000000000',
      paymentMethod: 'cash',
      totalAmount: 32400,
    },
  };
  const res = () => ({
    status(code) { this.code = code; return this; },
    json(body) { this.body = body; return this; },
  });
  let response = res();
  await createOrder(request, response);
  assert.equal(response.code, 201);
  assert.equal(response.body.totalAmount, 32400);
  assert.equal(persisted[0].items[0].name, 'Cải thìa');
  assert.equal(persisted[0].items[0].price, 16200);
  assert.equal(persisted[0].username, 'fixture-shopper');

  catalog[0].discountPercent = 5;
  response = res();
  await createOrder(request, response);
  assert.equal(response.code, 409);
  assert.equal(persisted.length, 1);
});
