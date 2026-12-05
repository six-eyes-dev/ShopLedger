'use strict';

var test = require('node:test');
var assert = require('node:assert/strict');
var orders = require('../lib/orders');
var dates = require('../lib/dates');
var ledger = require('../lib/ledger');

function sampleOrders() {
  return {
    orders: [
      { id: 1, date: '15/03/2022' },
      { id: 2, date: '30/01/2022' },
      { id: 3, date: '28/12/2021' }
    ]
  };
}

function customerDb() {
  return {
    nextSettlementId: 1,
    customers: [{ id: 7, name: 'Meera', openingBalance: 0, totalBilled: 2432.01, totalSettled: 1200 }],
    settlements: []
  };
}

test('orders.list sorts mixed DD/MM/YYYY dates newest first by calendar date', function () {
  assert.deepEqual(orders.list(sampleOrders()).map(function (order) { return order.id; }), [1, 2, 3]);
});

test('orders.list includes the YYYY-MM-DD date range for DD/MM/YYYY orders', function () {
  var db = sampleOrders();
  db.orders.push({ id: 4, date: '16/03/2022' });
  var result = orders.list(db, { from: '2022-01-30', to: '2022-03-15' });
  assert.deepEqual(result.map(function (order) { return order.id; }), [1, 2]);
});

test('CURRENT BEHAVIOUR: normalizeDateKey converts ISO dates to DD/MM/YYYY and leaves other text trimmed', function () {
  assert.equal(dates.normalizeDateKey('2022-03-15'), '15/03/2022');
  assert.equal(dates.normalizeDateKey(' 30/01/2022 '), '30/01/2022');
  assert.equal(dates.normalizeDateKey('2022-3-5'), '5/3/2022');
  assert.equal(dates.normalizeDateKey(''), '');
  assert.equal(dates.normalizeDateKey(null), '');
});

test('CURRENT BEHAVIOUR: numeric settlement subtracts from Meera balance', function () {
  var db = customerDb();
  var result = ledger.recordSettlement(db, 7, 500, 'cash');
  assert.equal(result.ok, true);
  assert.equal(result.customer.totalSettled, 1700);
  assert.equal(result.customer.balance, 732.01);
  assert.equal(result.settlement.amount, 500);
});

test('numeric string settlement updates Meera balance as a number', function () {
  var db = customerDb();
  var result = ledger.recordSettlement(db, 7, '500', 'cash');
  assert.equal(result.ok, true);
  assert.equal(result.customer.totalSettled, 1700);
  assert.equal(result.customer.balance, 732.01);
  assert.equal(result.settlement.amount, 500);
});

test('CURRENT BEHAVIOUR: zero and negative settlement amounts are rejected', function () {
  [0, -1].forEach(function (amount) {
    var result = ledger.recordSettlement(customerDb(), 7, amount, 'cash');
    assert.equal(result.ok, false);
    assert.equal(result.error, 'Settlement amount must be greater than zero');
  });
});

test('orders.list applies from-only and to-only bounds inclusively', function () {
  var db = sampleOrders();
  assert.deepEqual(orders.list(db, { from: '2022-01-30' }).map(function (order) { return order.id; }), [1, 2]);
  assert.deepEqual(orders.list(db, { to: '2022-01-30' }).map(function (order) { return order.id; }), [2, 3]);
});

