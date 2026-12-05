const test = require('node:test');
const assert = require('node:assert');
const inventory = require('../lib/inventory');
const orders = require('../lib/orders');

test('check accepts buying the last sellable unit', function () {
  const products = [{ id: 1, name: 'Rice', stock: 1, reserved: 0 }];

  assert.deepStrictEqual(inventory.check(products, [{ id: 1, qty: 1 }]), { ok: true });
});

test('CURRENT BEHAVIOUR: check rejects quantities above sellable stock', function () {
  const products = [{ id: 1, name: 'Rice', stock: 1, reserved: 0 }];

  assert.deepStrictEqual(inventory.check(products, [{ id: 1, qty: 2 }]), {
    ok: false,
    msg: 'Rice is out of stock (1 sellable available)'
  });
});

test('CURRENT BEHAVIOUR: check accepts a zero quantity', function () {
  const products = [{ id: 1, name: 'Rice', stock: 1, reserved: 0 }];

  assert.deepStrictEqual(inventory.check(products, [{ id: 1, qty: 0 }]), { ok: true });
});

test('check accepts all units remaining after reservations', function () {
  const products = [{ id: 1, name: 'Rice', stock: 4, reserved: 3 }];

  assert.deepStrictEqual(inventory.check(products, [{ id: 1, qty: 1 }]), { ok: true });
});

test('cancelling a pending order restores stock and preserves reservations', function () {
  const product = { id: 7, sku: 'RICE-7', name: 'Rice', hsn: '1006', price: 50, stock: 8, reserved: 3 };
  const items = [{
    id: product.id,
    sku: product.sku,
    name: product.name,
    hsn: product.hsn,
    price: product.price,
    qty: 2
  }];
  const db = {
    products: [product],
    orders: [{ id: 42, status: 'pending', paymentMode: 'cash', items: items, total: 100 }]
  };

  const before = { stock: product.stock, reserved: product.reserved };
  inventory.reserve(db.products, items);
  const afterReserve = { stock: product.stock, reserved: product.reserved };
  const result = orders.cancel(db, 42, 'Customer cancelled');
  const afterCancel = { stock: product.stock, reserved: product.reserved };

  assert.deepStrictEqual(before, { stock: 8, reserved: 3 });
  assert.deepStrictEqual(afterReserve, { stock: 6, reserved: 3 });
  assert.strictEqual(result.ok, true);
  assert.strictEqual(db.orders[0].status, 'cancelled');
  assert.deepStrictEqual(afterCancel, { stock: 8, reserved: 3 });
});

test('a customer can buy exactly the remaining sellable quantity, but never more', function () {
  const products = [{ id: 1, name: 'Rice', stock: 4, reserved: 3 }];

  assert.deepStrictEqual(inventory.check(products, [{ id: 1, qty: 1 }]), { ok: true });
  assert.strictEqual(inventory.check(products, [{ id: 1, qty: 2 }]).ok, false);
});

test('cancelling a pending order restores stock exactly once', function () {
  const product = { id: 7, sku: 'RICE-7', name: 'Rice', hsn: '1006', price: 50, stock: 8, reserved: 3 };
  const items = [{
    id: product.id,
    sku: product.sku,
    name: product.name,
    hsn: product.hsn,
    price: product.price,
    qty: 2
  }];
  const db = {
    products: [product],
    orders: [{ id: 42, status: 'pending', paymentMode: 'cash', items: items, total: 100 }]
  };

  inventory.reserve(db.products, items);
  assert.deepStrictEqual({ stock: product.stock, reserved: product.reserved }, { stock: 6, reserved: 3 });
  assert.strictEqual(orders.cancel(db, 42, 'Customer cancelled').ok, true);
  assert.deepStrictEqual({ stock: product.stock, reserved: product.reserved }, { stock: 8, reserved: 3 });
  assert.strictEqual(orders.cancel(db, 42, 'Customer cancelled').ok, false);
  assert.deepStrictEqual({ stock: product.stock, reserved: product.reserved }, { stock: 8, reserved: 3 });
});
