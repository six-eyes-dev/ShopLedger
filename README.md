# ShopLedger

ShopLedger is a small shop billing and inventory app for orders, stock, customer credit, and GST invoices.

## Fixes made

### Invoices showed totals that did not match checkout

**Cause:** The invoice worked out tax and discounts separately from checkout, so the two could show different GST rates, discounts, or totals.

**Fix:** Invoices now use the same price and tax calculation as checkout. The invoice and order record stay aligned.

### The last available item could not be sold, and cancelled orders did not return stock

**Cause:** The stock check treated selling the exact remaining quantity as out of stock. Cancellation also released reserved quantities instead of putting sold items back into physical stock.

**Fix:** A sale can use all remaining sellable stock, while larger orders are still rejected. Cancelling an order restores its items to stock once.

### Order dates and customer payments could be handled incorrectly

**Cause:** Dates written as day/month/year were sorted like plain text, which could put orders in the wrong order or date range. Settlement amounts could also be processed as text instead of numbers.

**Fix:** Order dates are compared as calendar dates. Settlement amounts are checked and converted to numbers before updating the customer balance.

## Run locally

Create local settings and sample data, install dependencies, and start the app:

```bash
cp config.example.js config.js
cp data/db.example.json data/db.json
npm install
npm start
```

The app starts at [http://localhost:3000](http://localhost:3000). Set `ADMIN_KEY` in your environment if you use the admin export. Keep your local `config.js` and `data/db.json` private; they are excluded from Git. To run the test suite, use:

```bash
node --test
```
