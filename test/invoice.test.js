'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

const orders = [
  {
    id: 1001,
    coupon: '',
    items: [
      { id: 'rice', name: 'Rice', price: 100, qty: 1, hsn: '1006', gstRate: 5 },
      { id: 'ghee', name: 'Ghee', price: 200, qty: 1, hsn: '0405', gstRate: 12 }
    ],
    expected: { subtotal: 300, discount: 0, tax: 29, cgst: 14.5, sgst: 14.5, total: 329,
      rowTaxes: [5, 24], percentages: [5, 12] }
  },
  {
    id: 1002,
    coupon: 'SAVE10',
    items: [
      { id: 'rice', name: 'Rice', price: 600, qty: 1, hsn: '1006', gstRate: 5 },
      { id: 'ghee', name: 'Ghee', price: 400, qty: 1, hsn: '0405', gstRate: 12 }
    ],
    expected: { subtotal: 1000, discount: 100, tax: 70.2, cgst: 35.1, sgst: 35.1, total: 970.2,
      rowTaxes: [27, 43.2], percentages: [5, 12] }
  },
  {
    id: 1004,
    coupon: 'SAVE10',
    items: [
      { id: 'rice', name: 'Rice', price: 1000, qty: 1, hsn: '1006', gstRate: 5 },
      { id: 'ghee', name: 'Ghee', price: 1240, qty: 1, hsn: '0405', gstRate: 12 }
    ],
    expected: { subtotal: 2240, discount: 150, tax: 185.49, cgst: 92.75, sgst: 92.74, total: 2275.49,
      rowTaxes: [46.65, 138.84], percentages: [5, 12] }
  },
  {
    id: 1008,
    coupon: '',
    items: [
      { id: 'tea', name: 'Tea', price: 500, qty: 2, hsn: '0902', gstRate: 18 },
      { id: 'coffee', name: 'Coffee', price: 250, qty: 1, hsn: '0901', gstRate: 18 }
    ],
    expected: { subtotal: 1250, discount: 0, tax: 225, cgst: 112.5, sgst: 112.5, total: 1475,
      rowTaxes: [180, 45], percentages: [18, 18] }
  }
];

for (const order of orders) {
  test(`CURRENT BEHAVIOUR: invoice figures for #${order.id} (${order.coupon || 'no coupon'})`, () => {
    const actual = invoice.computeInvoiceFigures(order);
    const checkout = pricing.computeTotals(order.items, order.coupon);
    assert.deepEqual(
      { subtotal: actual.subtotal, discount: actual.discount, tax: actual.tax,
        cgst: actual.cgst, sgst: actual.sgst, total: actual.total,
        rowTaxes: actual.rows.map(row => row.lineTax),
        percentages: actual.rows.map(row => row.gstPercent) },
      order.expected
    );
    assert.equal(checkout.subtotal, order.expected.subtotal);
    assert.equal(checkout.discount, order.id === 1004 ? 150 : (order.id === 1002 ? 100 : 0));
  });
}

test('invoice matches checkout totals for all ticket examples', () => {
  for (const order of orders) {
    const actual = invoice.computeInvoiceFigures(order);
    const checkout = pricing.computeTotals(order.items, order.coupon);
    assert.deepEqual(
      { subtotal: actual.subtotal, discount: actual.discount, tax: actual.tax,
        cgst: actual.cgst, sgst: actual.sgst, total: actual.total,
        lines: actual.rows.map(row => ({ gstPercent: row.gstPercent, tax: row.lineTax })) },
      { subtotal: checkout.subtotal, discount: checkout.discount, tax: checkout.tax,
        cgst: checkout.cgst, sgst: checkout.sgst, total: checkout.total,
        lines: checkout.lines.map(line => ({ gstPercent: line.gstPercent, tax: line.tax })) },
      `invoice differs from checkout for #${order.id}`
    );
  }
});
