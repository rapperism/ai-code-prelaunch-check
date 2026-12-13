const express = require('express');
const app = express();
const { Pool } = require('pg');
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

// invoice total: subtotal + vat, charged in cents
function invoiceTotal(subtotalCents, vatRate) {
  const vatCents = Math.round(subtotalCents * vatRate);
  const totalCents = subtotalCents + vatCents;
  return { subtotalCents, vatCents, totalCents };
}

app.get('/invoices', async (req, res) => {
  const { rows } = await pool.query('SELECT id, customer, total_cents FROM invoices ORDER BY id DESC LIMIT 50');
  res.json(rows);
});

app.post('/invoices/:id/pay', async (req, res) => {
  const key = 'inv-' + req.params.id;
  try {
    const charge = await stripe.paymentIntents.create(
      { amount: req.body.amountCents, currency: 'usd' },
      { idempotencyKey: key, timeout: 10000 }
    );
    res.json({ ok: true, id: charge.id });
  } catch (err) {
    console.error('pay failed', err && err.message);
    res.status(502).json({ ok: false });
  }
});

app.listen(process.env.PORT || 3000);
